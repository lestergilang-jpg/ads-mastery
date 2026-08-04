const express = require('express');
const router  = express.Router();
const { v4: uuidv4 } = require('uuid');
const { query, getClient } = require('../config/db');
const { authMiddleware, adminGuard } = require('../middleware/auth');
const { createSnapToken, verifySignature } = require('../services/midtrans');
const { sendInvoiceEmail } = require('../services/mailer');
const { assignPremiumRole, addMemberToGuild } = require('../services/discord');
const { grantCourseAccess } = require('../services/courseService');

// ── POST /api/transactions/checkout ─────────────────────
router.post('/checkout', authMiddleware, async (req, res) => {
  try {
    const { course_id, voucher_code } = req.body;
    const userId = req.user.id;

    // Cek kursus
    const { rows: [course] } = await query('SELECT * FROM courses WHERE id = $1 AND is_active = true', [course_id]);
    if (!course) return res.status(404).json({ success: false, message: 'Kursus tidak ditemukan.' });

    // Cek apakah sudah punya akses
    const access = await query('SELECT id FROM user_courses WHERE user_id = $1 AND course_id = $2', [userId, course_id]);
    if (access.rows.length > 0) return res.status(409).json({ success: false, message: 'Anda sudah memiliki akses ke kursus ini.' });

    const pendingTx = await query(
      'SELECT id, snap_token, snap_redirect_url FROM transactions WHERE user_id=$1 AND course_id=$2 AND status=$3',
      [userId, course_id, 'pending']
    );
    if (pendingTx.rows.length > 0 && pendingTx.rows[0].snap_token) {
      return res.json({ success: true, snap_token: pendingTx.rows[0].snap_token, snap_redirect_url: pendingTx.rows[0].snap_redirect_url, order_id: pendingTx.rows[0].id });
    }

    // Hitung harga (dengan voucher jika ada)
    let finalAmount = parseFloat(course.price);
    let voucherId   = null;
    let discount    = 0;

    if (voucher_code) {
      const { rows: [voucher] } = await query(
        'SELECT * FROM vouchers WHERE code = $1 AND is_active = true AND (expiry_date IS NULL OR expiry_date > NOW()) AND used_count < usage_limit',
        [voucher_code.toUpperCase()]
      );
      
      if (!voucher) {
        return res.status(400).json({ success: false, message: 'Kode voucher tidak valid, kedaluwarsa, atau kuota habis.' });
      }

      // 1. Cek batasan kursus
      const { rows: allowedCourses } = await query('SELECT course_id FROM voucher_courses WHERE voucher_id=$1', [voucher.id]);
      if (allowedCourses.length > 0) {
        const isAllowed = allowedCourses.some(c => c.course_id === parseInt(course_id));
        if (!isAllowed) {
          return res.status(400).json({ success: false, message: 'Voucher ini tidak dapat digunakan untuk kursus ini.' });
        }
      }

      // 2. Cek user_limit
      const { rows: usage } = await query('SELECT count(*) FROM voucher_usage WHERE voucher_id=$1 AND user_id=$2', [voucher.id, userId]);
      const userUsedCount = parseInt(usage[0].count);
      if (userUsedCount >= voucher.user_limit) {
        return res.status(400).json({ success: false, message: `Anda sudah mencapai batas penggunaan voucher ini (${voucher.user_limit}x).` });
      }

      discount    = voucher.type === 'percentage' ? finalAmount * (voucher.value / 100) : parseFloat(voucher.value);
      discount    = Math.min(discount, finalAmount); // Diskon tidak boleh melebihi harga
      finalAmount = Math.max(0, finalAmount - discount);
      voucherId   = voucher.id;
    }

    const orderId = `SAM-${Date.now()}-${uuidv4().split('-')[0].toUpperCase()}`;
    const { rows: [user] } = await query('SELECT name, email, whatsapp_number FROM users WHERE id=$1', [userId]);

    // Buat Snap Token
    const { snap_token, snap_redirect_url } = await createSnapToken({
      orderId,
      amount: Math.round(finalAmount),
      customerName: user.name,
      customerEmail: user.email,
      customerPhone: user.whatsapp_number,
      itemName: course.title,
    });

    // Simpan transaksi
    await query(`
      INSERT INTO transactions (id, user_id, course_id, amount, status, snap_token, snap_redirect_url, voucher_id, discount_amount)
      VALUES ($1, $2, $3, $4, 'pending', $5, $6, $7, $8)
    `, [orderId, userId, course_id, finalAmount, snap_token, snap_redirect_url, voucherId, discount]);

    res.json({ success: true, snap_token, snap_redirect_url, order_id: orderId });
  } catch (err) {
    console.error('Checkout error:', err);
    res.status(500).json({ success: false, message: 'Gagal memproses pembayaran.' });
  }
});

// ── POST /api/transactions/webhook ──────────────────────
// Endpoint untuk notifikasi dari Midtrans (TANPA auth)
router.post('/webhook', async (req, res) => {
  const client = await getClient();
  try {
    const {
      order_id, transaction_status, fraud_status,
      status_code, gross_amount, signature_key, payment_type,
    } = req.body;

    // Verifikasi signature
    if (!verifySignature(order_id, status_code, gross_amount, signature_key)) {
      console.warn('⚠️ Invalid Midtrans signature for order:', order_id);
      return res.status(403).json({ success: false, message: 'Invalid signature.' });
    }

    const isSuccess = (transaction_status === 'settlement' || transaction_status === 'capture') && fraud_status !== 'deny';
    const isFailed  = ['cancel', 'deny', 'expire'].includes(transaction_status);

    if (isSuccess) {
      await client.query('BEGIN');

      // Update transaksi
      await client.query(`
        UPDATE transactions SET status='success', payment_type=$1, paid_at=NOW(), updated_at=NOW() WHERE id=$2
      `, [payment_type, order_id]);

      // Ambil data transaksi
      const { rows: [tx] } = await client.query(
        'SELECT t.*, u.email, u.name, u.discord_id, u.is_active, c.title as course_title FROM transactions t JOIN users u ON u.id=t.user_id JOIN courses c ON c.id=t.course_id WHERE t.id=$1',
        [order_id]
      );

      if (!tx) throw new Error('Transaction not found after update.');

      // Tambah akses kursus (Handle Parent/Bundle)
      await grantCourseAccess(tx.user_id, tx.course_id, client);

      // Aktifkan is_active jika pertama kali beli
      await client.query(
        'UPDATE users SET is_active=true, updated_at=NOW() WHERE id=$1 AND is_active=false',
        [tx.user_id]
      );

      // Handle voucher usage
      const { rows: [transactionData] } = await client.query('SELECT voucher_id FROM transactions WHERE id=$1', [order_id]);
      if (transactionData?.voucher_id) {
        await client.query('INSERT INTO voucher_usage (voucher_id, user_id, order_id) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING', [transactionData.voucher_id, tx.user_id, order_id]);
        await client.query('UPDATE vouchers SET used_count = used_count + 1 WHERE id=$1', [transactionData.voucher_id]);
      }

      await client.query('COMMIT');

      // Side effects (non-blocking)
      sendInvoiceEmail(tx.email, tx.name, {
        orderId: order_id, courseName: tx.course_title, amount: tx.amount, paidAt: new Date(),
      }).catch(e => console.error('Invoice email error:', e));

      if (tx.discord_id) {
        assignPremiumRole(tx.discord_id).catch(e => console.error('Discord role error:', e));
      }

    } else if (isFailed) {
      await client.query(
        "UPDATE transactions SET status='failed', updated_at=NOW() WHERE id=$1",
        [order_id]
      );
    }

    res.status(200).json({ success: true });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Webhook error:', err);
    res.status(500).json({ success: false, message: 'Webhook processing failed.' });
  } finally {
    client.release();
  }
});

// ── GET /api/transactions/my ─────────────────────────────
router.get('/my', authMiddleware, async (req, res) => {
  try {
    const { rows } = await query(`
      SELECT t.id, t.amount, t.status, t.payment_type, t.paid_at, t.created_at, t.snap_token, c.title as course_title, c.thumbnail
      FROM transactions t JOIN courses c ON c.id = t.course_id
      WHERE t.user_id = $1 ORDER BY t.created_at DESC
    `, [req.user.id]);
    res.json({ success: true, transactions: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil riwayat transaksi.' });
  }
});

// ── GET /api/transactions/admin/all (Admin) ──────────────
router.get('/admin/all', authMiddleware, adminGuard, async (req, res) => {
  try {
    const { status } = req.query;
    let sql = `
      SELECT t.*, u.name as user_name, u.email, c.title as course_title
      FROM transactions t JOIN users u ON u.id=t.user_id JOIN courses c ON c.id=t.course_id
    `;
    const params = [];
    if (status) { sql += ' WHERE t.status = $1'; params.push(status); }
    sql += ' ORDER BY t.created_at DESC';

    const { rows } = await query(sql, params);
    res.json({ success: true, transactions: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil data transaksi.' });
  }
});

// ── POST /api/transactions/:id/activate (Admin - Manual Activate) ──
router.post('/:id/activate', authMiddleware, adminGuard, async (req, res) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');
    const { rows: [tx] } = await client.query('SELECT * FROM transactions WHERE id=$1', [req.params.id]);
    if (!tx) return res.status(404).json({ success: false, message: 'Transaksi tidak ditemukan.' });

    await client.query("UPDATE transactions SET status='success', paid_at=NOW(), updated_at=NOW() WHERE id=$1", [tx.id]);
    
    // Tambah akses kursus (Handle Parent/Bundle)
    await grantCourseAccess(tx.user_id, tx.course_id, client);
    await client.query("UPDATE users SET is_active=true WHERE id=$1", [tx.user_id]);

    await client.query('COMMIT');
    res.json({ success: true, message: 'Transaksi berhasil diaktifkan secara manual.' });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ success: false, message: 'Gagal mengaktifkan transaksi.' });
  } finally {
    client.release();
  }
});

module.exports = router;

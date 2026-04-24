const express = require('express');
const router  = express.Router();
const { query, getClient } = require('../config/db');
const { authMiddleware, adminGuard } = require('../middleware/auth');

// ── PUBLIC ───────────────────────────────────────────────
// POST /api/vouchers/validate
router.post('/validate', authMiddleware, async (req, res) => {
  try {
    const { code, course_id } = req.body;
    if (!code) return res.status(400).json({ success: false, message: 'Kode voucher wajib diisi.' });
    if (!course_id) return res.status(400).json({ success: false, message: 'ID Kursus wajib disertakan.' });

    const { rows: [voucher] } = await query(
      'SELECT * FROM vouchers WHERE code=$1 AND is_active=true AND (expiry_date IS NULL OR expiry_date > NOW()) AND used_count < usage_limit',
      [code.toUpperCase()]
    );
    
    if (!voucher) {
      return res.status(404).json({ success: false, message: 'Kode voucher tidak valid, sudah kedaluwarsa, atau kuota habis.' });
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
    const { rows: usage } = await query('SELECT count(*) FROM voucher_usage WHERE voucher_id=$1 AND user_id=$2', [voucher.id, req.user.id]);
    const userUsedCount = parseInt(usage[0].count);
    if (userUsedCount >= voucher.user_limit) {
      return res.status(400).json({ success: false, message: `Anda sudah mencapai batas penggunaan voucher ini (${voucher.user_limit}x).` });
    }

    const { rows: [course] } = await query('SELECT price FROM courses WHERE id=$1', [course_id]);
    if (!course) return res.status(404).json({ success: false, message: 'Kursus tidak ditemukan.' });

    const price    = parseFloat(course.price);
    let discount   = voucher.type === 'percentage' ? price * (voucher.value / 100) : parseFloat(voucher.value);
    discount = Math.min(discount, price);
    const finalPrice = Math.max(0, price - discount);

    res.json({
      success: true,
      voucher: { id: voucher.id, code: voucher.code, type: voucher.type, value: voucher.value },
      discount,
      final_price: finalPrice,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal memvalidasi voucher.' });
  }
});

// ── ADMIN (Mounted at /api/admin/vouchers) ───────────────

// GET /api/admin/vouchers/
router.get('/', authMiddleware, adminGuard, async (req, res) => {
  try {
    const { rows: vouchers } = await query('SELECT * FROM vouchers ORDER BY created_at DESC');
    for (let v of vouchers) {
      const { rows: courses } = await query('SELECT course_id FROM voucher_courses WHERE voucher_id=$1', [v.id]);
      v.course_ids = courses.map(c => c.course_id);
    }
    res.json({ success: true, vouchers });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil data voucher.' });
  }
});

// POST /api/admin/vouchers/
router.post('/', authMiddleware, adminGuard, async (req, res) => {
  const client = await getClient();
  try {
    const { code, type, value, usage_limit, user_limit, expiry_date, course_ids } = req.body;
    if (!code || !type || value === undefined) {
      return res.status(400).json({ success: false, message: 'Data wajib diisi.' });
    }

    await client.query('BEGIN');
    const { rows: [voucher] } = await client.query(`
      INSERT INTO vouchers (code, type, value, usage_limit, user_limit, expiry_date)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING *
    `, [code.toUpperCase(), type, value, usage_limit || 1, user_limit || 1, expiry_date || null]);

    if (Array.isArray(course_ids)) {
      for (const courseId of course_ids) {
        await client.query('INSERT INTO voucher_courses (voucher_id, course_id) VALUES ($1, $2)', [voucher.id, courseId]);
      }
    }
    await client.query('COMMIT');
    res.status(201).json({ success: true, voucher });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') return res.status(409).json({ success: false, message: 'Kode voucher sudah ada.' });
    res.status(500).json({ success: false, message: 'Gagal membuat voucher.' });
  } finally {
    client.release();
  }
});

// PUT /api/admin/vouchers/:id
router.put('/:id', authMiddleware, adminGuard, async (req, res) => {
  const client = await getClient();
  try {
    const { code, type, value, usage_limit, user_limit, expiry_date, is_active, course_ids } = req.body;
    await client.query('BEGIN');
    const { rows: [voucher] } = await client.query(`
      UPDATE vouchers SET code=$1, type=$2, value=$3, usage_limit=$4, user_limit=$5, expiry_date=$6, is_active=$7
      WHERE id=$8 RETURNING *
    `, [code?.toUpperCase(), type, value, usage_limit, user_limit, expiry_date, is_active, req.params.id]);

    if (!voucher) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Voucher tidak ditemukan.' });
    }

    await client.query('DELETE FROM voucher_courses WHERE voucher_id=$1', [req.params.id]);
    if (Array.isArray(course_ids)) {
      for (const courseId of course_ids) {
        await client.query('INSERT INTO voucher_courses (voucher_id, course_id) VALUES ($1, $2)', [voucher.id, courseId]);
      }
    }
    await client.query('COMMIT');
    res.json({ success: true, voucher });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ success: false, message: 'Gagal memperbarui voucher.' });
  } finally {
    client.release();
  }
});

// DELETE /api/admin/vouchers/:id
router.delete('/:id', authMiddleware, adminGuard, async (req, res) => {
  try {
    const { rows: usage } = await query('SELECT id FROM voucher_usage WHERE voucher_id=$1 LIMIT 1', [req.params.id]);
    if (usage.length > 0) return res.status(400).json({ success: false, message: 'Voucher sudah pernah digunakan.' });
    await query('DELETE FROM vouchers WHERE id=$1', [req.params.id]);
    res.json({ success: true, message: 'Voucher dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal menghapus voucher.' });
  }
});

module.exports = router;

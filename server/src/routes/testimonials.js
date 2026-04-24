const express = require('express');
const router  = express.Router();
const { query } = require('../config/db');
const { authMiddleware, adminGuard, premiumGuard } = require('../middleware/auth');

// ── GET /api/testimonials/public ────────────────────────
// Publik: untuk landing page
router.get('/public', async (req, res) => {
  try {
    const { rows } = await query(`
      SELECT t.id, t.rating, t.content, t.occupation, u.name, u.avatar_url
      FROM testimonials t JOIN users u ON u.id = t.user_id
      WHERE t.is_public = true ORDER BY t.created_at DESC
    `);
    res.json({ success: true, testimonials: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil testimoni.' });
  }
});

// ── GET /api/testimonials/mine ───────────────────────────
router.get('/mine', authMiddleware, async (req, res) => {
  try {
    const { rows } = await query('SELECT * FROM testimonials WHERE user_id=$1', [req.user.id]);
    res.json({ success: true, testimonial: rows[0] || null });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil testimoni.' });
  }
});

// ── POST /api/testimonials ───────────────────────────────
// Hanya member premium
router.post('/', authMiddleware, premiumGuard, async (req, res) => {
  try {
    const { rating, content, occupation } = req.body;
    if (!rating || !content) return res.status(400).json({ success: false, message: 'Rating dan konten wajib diisi.' });
    if (rating < 1 || rating > 5) return res.status(400).json({ success: false, message: 'Rating harus antara 1-5.' });

    const { rows: [existing] } = await query('SELECT id FROM testimonials WHERE user_id=$1', [req.user.id]);
    if (existing) {
      // Update jika sudah ada
      const { rows: [t] } = await query(
        'UPDATE testimonials SET rating=$1, content=$2, occupation=$3, is_public=false, updated_at=NOW() WHERE user_id=$4 RETURNING *',
        [rating, content.trim(), occupation, req.user.id]
      );
      return res.json({ success: true, message: 'Testimoni berhasil diperbarui dan menunggu persetujuan.', testimonial: t });
    }

    const { rows: [t] } = await query(
      'INSERT INTO testimonials (user_id, rating, content, occupation, is_public) VALUES ($1,$2,$3,$4,false) RETURNING *',
      [req.user.id, rating, content.trim(), occupation]
    );
    res.status(201).json({ success: true, message: 'Testimoni berhasil dikirim dan menunggu persetujuan.', testimonial: t });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal menyimpan testimoni.' });
  }
});

// ── GET /api/testimonials/admin/all (Admin) ──────────────
router.get('/admin/all', authMiddleware, adminGuard, async (req, res) => {
  try {
    const { rows } = await query(`
      SELECT t.*, u.name, u.email, u.avatar_url
      FROM testimonials t JOIN users u ON u.id=t.user_id
      ORDER BY t.created_at DESC
    `);
    res.json({ success: true, testimonials: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil data testimoni.' });
  }
});

// ── PATCH /api/testimonials/:id/approve (Admin) ──────────
router.patch('/:id/approve', authMiddleware, adminGuard, async (req, res) => {
  try {
    await query('UPDATE testimonials SET is_public=true, updated_at=NOW() WHERE id=$1', [req.params.id]);
    res.json({ success: true, message: 'Testimoni berhasil disetujui.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal menyetujui testimoni.' });
  }
});

// ── PATCH /api/testimonials/:id/reject (Admin) ───────────
router.patch('/:id/reject', authMiddleware, adminGuard, async (req, res) => {
  try {
    await query('UPDATE testimonials SET is_public=false, updated_at=NOW() WHERE id=$1', [req.params.id]);
    res.json({ success: true, message: 'Testimoni berhasil ditolak.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal menolak testimoni.' });
  }
});

// ── DELETE /api/testimonials/:id (Admin) ─────────────────
router.delete('/:id', authMiddleware, adminGuard, async (req, res) => {
  try {
    await query('DELETE FROM testimonials WHERE id=$1', [req.params.id]);
    res.json({ success: true, message: 'Testimoni berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal menghapus testimoni.' });
  }
});

module.exports = router;

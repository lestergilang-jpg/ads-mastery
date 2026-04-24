const express = require('express');
const router  = express.Router();
const { query } = require('../config/db');
const { authMiddleware, adminGuard } = require('../middleware/auth');

// ── GET /api/settings ────────────────────────────────────
// Publik: ambil semua settings untuk landing page
router.get('/', async (req, res) => {
  try {
    const { rows } = await query('SELECT key, value FROM settings');
    // Convert array ke object { key: value }
    const settings = rows.reduce((acc, row) => {
      acc[row.key] = row.value;
      return acc;
    }, {});
    res.json({ success: true, settings });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil pengaturan.' });
  }
});

// ── GET /api/settings/:key ───────────────────────────────
router.get('/:key', async (req, res) => {
  try {
    const { rows } = await query('SELECT key, value FROM settings WHERE key=$1', [req.params.key]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Setting tidak ditemukan.' });
    res.json({ success: true, key: rows[0].key, value: rows[0].value });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil pengaturan.' });
  }
});

// ── PUT /api/settings/:key (Admin) ───────────────────────
router.put('/:key', authMiddleware, adminGuard, async (req, res) => {
  try {
    const { value } = req.body;
    if (value === undefined) return res.status(400).json({ success: false, message: 'Value wajib diisi.' });

    await query(`
      INSERT INTO settings (key, value, updated_at) VALUES ($1, $2, NOW())
      ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=NOW()
    `, [req.params.key, JSON.stringify(value)]);

    res.json({ success: true, message: 'Pengaturan berhasil disimpan.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal menyimpan pengaturan.' });
  }
});

module.exports = router;

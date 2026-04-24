const express = require('express');
const router  = express.Router();
const { query } = require('../config/db');
const { authMiddleware, adminGuard } = require('../middleware/auth');

// ── GET /api/courses ─────────────────────────────────────
// Publik: daftar semua kursus aktif
router.get('/', async (req, res) => {
  try {
    const { rows } = await query(`
      SELECT id, title, description, thumbnail, price, original_price,
             (SELECT COUNT(*) FROM lessons WHERE course_id = courses.id) AS total_lessons
      FROM courses WHERE is_active = true ORDER BY created_at DESC
    `);
    res.json({ success: true, courses: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil data kursus.' });
  }
});

// ── GET /api/courses/:id ─────────────────────────────────
// Publik: detail satu kursus
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await query('SELECT * FROM courses WHERE id = $1 AND is_active = true', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Kursus tidak ditemukan.' });
    res.json({ success: true, course: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil data kursus.' });
  }
});

// ── GET /api/courses/:id/lessons ─────────────────────────
// AUTH REQUIRED — Proteksi video_url
router.get('/:id/lessons', authMiddleware, async (req, res) => {
  try {
    const courseId = req.params.id;
    const userId   = req.user.id;

    // Cek apakah user punya akses ke kursus ini
    const accessCheck = await query(
      'SELECT id FROM user_courses WHERE user_id = $1 AND course_id = $2 AND status = $3',
      [userId, courseId, 'active']
    );
    const hasAccess = accessCheck.rows.length > 0 || req.user.role === 'admin';

    const { rows } = await query(
      'SELECT id, title, description, duration, order_index, is_preview, video_url FROM lessons WHERE course_id = $1 ORDER BY order_index ASC',
      [courseId]
    );

    // Sembunyikan video_url jika tidak punya akses (kecuali preview)
    const lessons = rows.map(lesson => ({
      ...lesson,
      video_url: (hasAccess || lesson.is_preview) ? lesson.video_url : null,
      is_locked: !hasAccess && !lesson.is_preview,
    }));

    res.json({ success: true, lessons, has_access: hasAccess });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil data materi.' });
  }
});

// ── GET /api/courses/my/access ───────────────────────────
// AUTH: List kursus yang user sudah punya akses
router.get('/my/access', authMiddleware, async (req, res) => {
  try {
    const { rows } = await query(`
      SELECT c.id, c.title, c.thumbnail, c.description, uc.status, uc.granted_at
      FROM user_courses uc
      JOIN courses c ON c.id = uc.course_id
      WHERE uc.user_id = $1
    `, [req.user.id]);
    res.json({ success: true, courses: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil data akses kursus.' });
  }
});

// ═══ ADMIN ENDPOINTS ════════════════════════════════════

// ── GET /api/courses/admin/all (Admin) ───────────────────
// Semua kursus tanpa filter is_active, khusus admin
router.get('/admin/all', authMiddleware, adminGuard, async (req, res) => {
  try {
    const { rows } = await query(`
      SELECT id, title, description, thumbnail, price, original_price, is_active,
             (SELECT COUNT(*) FROM lessons WHERE course_id = courses.id) AS total_lessons,
             (SELECT COUNT(*) FROM course_bundles WHERE parent_id = courses.id) AS total_bundle,
             created_at
      FROM courses ORDER BY created_at DESC
    `);
    res.json({ success: true, courses: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil data kursus.' });
  }
});

// ── GET /api/courses/admin/:id (Admin) ───────────────────
// Detail satu kursus tanpa filter is_active, khusus admin
router.get('/admin/:id', authMiddleware, adminGuard, async (req, res) => {
  try {
    const { rows } = await query('SELECT * FROM courses WHERE id = $1', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Kursus tidak ditemukan.' });
    res.json({ success: true, course: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil data kursus.' });
  }
});

// ── GET /api/courses/admin/:id/lessons (Admin) ───────────
// Daftar materi satu kursus khusus admin (tampilkan semua, termasuk video_url)
router.get('/admin/:id/lessons', authMiddleware, adminGuard, async (req, res) => {
  try {
    const { rows } = await query(
      'SELECT * FROM lessons WHERE course_id = $1 ORDER BY order_index ASC',
      [req.params.id]
    );
    res.json({ success: true, lessons: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil data materi.' });
  }
});

// ── PUT /api/courses/:id/lessons/reorder (Admin) ─────────
// Batch update order_index setelah drag-and-drop
router.put('/:id/lessons/reorder', authMiddleware, adminGuard, async (req, res) => {
  try {
    // lessons: [{ id: 1, order_index: 0 }, { id: 2, order_index: 1 }, ...]
    const { lessons } = req.body;
    if (!Array.isArray(lessons)) {
      return res.status(400).json({ success: false, message: 'Format data tidak valid.' });
    }
    // Update satu per satu dalam satu transaksi
    await query('BEGIN');
    for (const lesson of lessons) {
      await query(
        'UPDATE lessons SET order_index = $1, updated_at = NOW() WHERE id = $2 AND course_id = $3',
        [lesson.order_index, lesson.id, req.params.id]
      );
    }
    await query('COMMIT');
    res.json({ success: true, message: 'Urutan materi berhasil diperbarui.' });
  } catch (err) {
    await query('ROLLBACK');
    res.status(500).json({ success: false, message: 'Gagal memperbarui urutan materi.' });
  }
});

// ── POST /api/courses (Admin) ────────────────────────────
router.post('/', authMiddleware, adminGuard, async (req, res) => {
  try {
    const { title, description, thumbnail, price, original_price } = req.body;
    if (!title || price === undefined) {
      return res.status(400).json({ success: false, message: 'Judul dan harga wajib diisi.' });
    }
    const { rows: [course] } = await query(`
      INSERT INTO courses (title, description, thumbnail, price, original_price)
      VALUES ($1, $2, $3, $4, $5) RETURNING *
    `, [title, description, thumbnail, price, original_price || price]);
    res.status(201).json({ success: true, course });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal membuat kursus.' });
  }
});

// ── PUT /api/courses/:id (Admin) ─────────────────────────
router.put('/:id', authMiddleware, adminGuard, async (req, res) => {
  try {
    const { title, description, thumbnail, price, original_price, is_active } = req.body;
    const { rows: [course] } = await query(`
      UPDATE courses SET title=$1, description=$2, thumbnail=$3, price=$4, original_price=$5, is_active=$6, updated_at=NOW()
      WHERE id=$7 RETURNING *
    `, [title, description, thumbnail, price, original_price, is_active, req.params.id]);
    if (!course) return res.status(404).json({ success: false, message: 'Kursus tidak ditemukan.' });
    res.json({ success: true, course });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal memperbarui kursus.' });
  }
});

// ── DELETE /api/courses/:id (Admin) ─────────────────────
router.delete('/:id', authMiddleware, adminGuard, async (req, res) => {
  try {
    await query('DELETE FROM courses WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'Kursus berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal menghapus kursus.' });
  }
});

// ── POST /api/courses/:id/lessons (Admin) ────────────────
router.post('/:id/lessons', authMiddleware, adminGuard, async (req, res) => {
  try {
    const { title, description, video_url, duration, order_index, is_preview } = req.body;
    const { rows: [lesson] } = await query(`
      INSERT INTO lessons (course_id, title, description, video_url, duration, order_index, is_preview)
      VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *
    `, [req.params.id, title, description, video_url, duration || 0, order_index || 0, is_preview || false]);
    res.status(201).json({ success: true, lesson });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal membuat materi.' });
  }
});

// ── PUT /api/courses/:id/lessons/:lessonId (Admin) ───────
router.put('/:id/lessons/:lessonId', authMiddleware, adminGuard, async (req, res) => {
  try {
    const { title, description, video_url, duration, order_index, is_preview } = req.body;
    const { rows: [lesson] } = await query(`
      UPDATE lessons SET title=$1, description=$2, video_url=$3, duration=$4, order_index=$5, is_preview=$6, updated_at=NOW()
      WHERE id=$7 AND course_id=$8 RETURNING *
    `, [title, description, video_url, duration, order_index, is_preview, req.params.lessonId, req.params.id]);
    if (!lesson) return res.status(404).json({ success: false, message: 'Materi tidak ditemukan.' });
    res.json({ success: true, lesson });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal memperbarui materi.' });
  }
});

// ── DELETE /api/courses/:id/lessons/:lessonId (Admin) ────
router.delete('/:id/lessons/:lessonId', authMiddleware, adminGuard, async (req, res) => {
  try {
    await query('DELETE FROM lessons WHERE id = $1 AND course_id = $2', [req.params.lessonId, req.params.id]);
    res.json({ success: true, message: 'Materi berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal menghapus materi.' });
  }
});

// ── GET /api/courses/admin/:id/bundle (Admin) ─────────────
// Ambil daftar kursus yang menjadi "anak" dari kursus ini
router.get('/admin/:id/bundle', authMiddleware, adminGuard, async (req, res) => {
  try {
    const { rows } = await query(`
      SELECT c.id, c.title, c.thumbnail
      FROM course_bundles cb
      JOIN courses c ON c.id = cb.child_id
      WHERE cb.parent_id = $1
    `, [req.params.id]);
    res.json({ success: true, children: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil data bundle.' });
  }
});

// ── POST /api/courses/admin/:id/bundle (Admin) ────────────
// Tambahkan kursus lain ke dalam bundle kursus ini
router.post('/admin/:id/bundle', authMiddleware, adminGuard, async (req, res) => {
  try {
    const { child_id } = req.body;
    if (req.params.id == child_id) {
      return res.status(400).json({ success: false, message: 'Kursus tidak bisa menjadi anak bagi dirinya sendiri.' });
    }
    await query(
      'INSERT INTO course_bundles (parent_id, child_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [req.params.id, child_id]
    );
    res.json({ success: true, message: 'Kursus berhasil ditambahkan ke bundle.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal menambahkan kursus ke bundle.' });
  }
});

// ── DELETE /api/courses/:id/bundle/:childId (Admin) ──
// Hapus kursus dari bundle
router.delete('/admin/:id/bundle/:childId', authMiddleware, adminGuard, async (req, res) => {
  try {
    await query(
      'DELETE FROM course_bundles WHERE parent_id = $1 AND child_id = $2',
      [req.params.id, req.params.childId]
    );
    res.json({ success: true, message: 'Kursus berhasil dihapus dari bundle.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal menghapus kursus dari bundle.' });
  }
});

module.exports = router;

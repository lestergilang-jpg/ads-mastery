const express = require('express');
const router  = express.Router();
const { query } = require('../config/db');
const { authMiddleware, adminGuard } = require('../middleware/auth');
const { grantCourseAccess } = require('../services/courseService');

// Semua route di sini membutuhkan auth + admin
router.use(authMiddleware, adminGuard);

// ── GET /api/admin/dashboard ─────────────────────────────
router.get('/dashboard', async (req, res) => {
  try {
    const [
      totalUsers,
      totalPremium,
      totalRevenue,
      revenueToday,
      revenueThisMonth,
      totalCourses,
      pendingTestimonials,
      recentTransactions,
    ] = await Promise.all([
      query("SELECT COUNT(*) FROM users WHERE role='user'"),
      query("SELECT COUNT(*) FROM users WHERE is_active=true AND role='user'"),
      query("SELECT COALESCE(SUM(amount),0) as total FROM transactions WHERE status='success'"),
      query("SELECT COALESCE(SUM(amount),0) as total FROM transactions WHERE status='success' AND DATE(paid_at)=CURRENT_DATE"),
      query("SELECT COALESCE(SUM(amount),0) as total FROM transactions WHERE status='success' AND DATE_TRUNC('month',paid_at)=DATE_TRUNC('month',NOW())"),
      query("SELECT COUNT(*) FROM courses"),
      query("SELECT COUNT(*) FROM testimonials WHERE is_public=false"),
      query(`
        SELECT t.id, t.amount, t.status, t.created_at, u.name as user_name, c.title as course_title
        FROM transactions t JOIN users u ON u.id=t.user_id JOIN courses c ON c.id=t.course_id
        ORDER BY t.created_at DESC LIMIT 10
      `),
    ]);

    res.json({
      success: true,
      stats: {
        total_users:           parseInt(totalUsers.rows[0].count),
        total_premium:         parseInt(totalPremium.rows[0].count),
        total_revenue:         parseFloat(totalRevenue.rows[0].total),
        revenue_today:         parseFloat(revenueToday.rows[0].total),
        revenue_this_month:    parseFloat(revenueThisMonth.rows[0].total),
        total_courses:         parseInt(totalCourses.rows[0].count),
        pending_testimonials:  parseInt(pendingTestimonials.rows[0].count),
      },
      recent_transactions: recentTransactions.rows,
    });
  } catch (err) {
    console.error('Admin dashboard error:', err);
    res.status(500).json({ success: false, message: 'Gagal mengambil data dashboard.' });
  }
});

// ── GET /api/admin/users ─────────────────────────────────
router.get('/users', async (req, res) => {
  try {
    const { rows } = await query(`
      SELECT id, name, email, whatsapp_number, role, is_active, is_verified,
             discord_username, avatar_url, created_at,
             (SELECT COUNT(*) FROM user_courses WHERE user_id=users.id) AS course_count
      FROM users ORDER BY created_at DESC
    `);
    res.json({ success: true, users: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil data user.' });
  }
});

// ── PATCH /api/admin/users/:id/role ──────────────────────
router.patch('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    if (!['admin', 'user'].includes(role)) return res.status(400).json({ success: false, message: 'Role tidak valid.' });
    await query('UPDATE users SET role=$1, updated_at=NOW() WHERE id=$2', [role, req.params.id]);
    res.json({ success: true, message: 'Role user berhasil diubah.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengubah role user.' });
  }
});

// ── PATCH /api/admin/users/:id/toggle-active ─────────────
router.patch('/users/:id/toggle-active', async (req, res) => {
  try {
    await query('UPDATE users SET is_active = NOT is_active, updated_at=NOW() WHERE id=$1', [req.params.id]);
    res.json({ success: true, message: 'Status user berhasil diperbarui.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal memperbarui status user.' });
  }
});

// ── POST /api/admin/users/:id/grant-access ───────────────
router.post('/users/:id/grant-access', async (req, res) => {
  try {
    const { course_id } = req.body;
    await grantCourseAccess(req.params.id, course_id);
    await query("UPDATE users SET is_active=true WHERE id=$1", [req.params.id]);
    res.json({ success: true, message: 'Akses kursus berhasil diberikan.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal memberikan akses kursus.' });
  }
});

module.exports = router;

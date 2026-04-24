const { query } = require('../config/db');

/**
 * Memberikan akses ke kursus utama DAN semua kursus anak (jika parent)
 * @param {string|number} userId 
 * @param {string|number} courseId 
 * @param {object} client - Optional DB client for transactions
 */
async function grantCourseAccess(userId, courseId, client = null) {
  const db = client || { query };

  // 1. Berikan akses ke kursus utama
  await db.query(`
    INSERT INTO user_courses (user_id, course_id, status)
    VALUES ($1, $2, 'active')
    ON CONFLICT (user_id, course_id) DO UPDATE SET status='active'
  `, [userId, courseId]);

  // 2. Ambil semua anak (child courses) jika ini adalah parent
  const { rows: children } = await db.query(
    'SELECT child_id FROM course_bundles WHERE parent_id = $1',
    [courseId]
  );

  // 3. Berikan akses ke semua anak secara rekursif (untuk jaga-jaga bundle di dalam bundle)
  // Tapi untuk sekarang kita buat simple 1-level dulu
  for (const child of children) {
    await db.query(`
      INSERT INTO user_courses (user_id, course_id, status)
      VALUES ($1, $2, 'active')
      ON CONFLICT (user_id, course_id) DO UPDATE SET status='active'
    `, [userId, child.child_id]);
  }
}

module.exports = { grantCourseAccess };

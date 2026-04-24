const { query } = require('../server/src/config/db');

async function migrate() {
  try {
    console.log('Migrating: Creating course_bundles table...');
    await query(`
      CREATE TABLE IF NOT EXISTS course_bundles (
        parent_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
        child_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
        PRIMARY KEY (parent_id, child_id)
      );
    `);
    console.log('Success: course_bundles table created.');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    process.exit();
  }
}

migrate();

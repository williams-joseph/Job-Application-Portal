import pool from './src/db.js';

(async () => {
  try {
    const res = await pool.query(`UPDATE admin_users SET password = 'kalikali'`);
    console.log(`Updated ${res.rowCount} admin users password to kalikali`);
  } catch (e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
})();

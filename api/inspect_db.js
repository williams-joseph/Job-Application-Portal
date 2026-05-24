import pool from './src/db.js';
(async () => {
  try {
    const res = await pool.query(`
      SELECT column_name, data_type, character_maximum_length 
      FROM information_schema.columns 
      WHERE table_name = 'applications';
    `);
    console.log(JSON.stringify(res.rows, null, 2));
    const constraints = await pool.query(`
      SELECT conname, pg_get_constraintdef(c.oid)
      FROM pg_constraint c
      JOIN pg_namespace n ON n.oid = c.connamespace
      WHERE conrelid = 'applications'::regclass;
    `);
    console.log("CONSTRAINTS:");
    console.log(JSON.stringify(constraints.rows, null, 2));
  } catch (e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
})();

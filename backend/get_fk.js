const { sql, poolPromise } = require('./database');
async function test() {
  try {
    const pool = await poolPromise;
    const query = `
      SELECT CONSTRAINT_NAME
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
      WHERE TABLE_NAME = 'Orders' AND COLUMN_NAME = 'AssignedToUserID'
    `;
    const res = await pool.request().query(query);
    console.log(res.recordset);
  } catch(e) {
    console.error(e);
  } finally {
    process.exit();
  }
}
test();

const { sql, poolPromise } = require('./database');
async function test() {
  try {
    const pool = await poolPromise;
    const res = await pool.request().query("SELECT COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'counter'");
    console.log(res.recordset);
  } catch(e) {
    console.error(e);
  } finally {
    process.exit();
  }
}
test();

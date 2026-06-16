const { sql, poolPromise } = require('./database');
async function test() {
  try {
    const pool = await poolPromise;
    const res = await pool.request().query("SELECT * FROM Roles");
    console.log(res.recordset);
  } catch(e) {
    console.error(e);
  } finally {
    process.exit();
  }
}
test();

const { sql, poolPromise } = require('./database');
async function test() {
  try {
    const pool = await poolPromise;
    const res = await pool.request().query("SELECT OrderID, AssignedToUserID, Status FROM Orders WHERE Status = 'Assigned to Designer' AND AssignedToUserID IS NOT NULL");
    console.log('Assigned jobs:', res.recordset);
  } catch(e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
}
test();

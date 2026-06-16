const { sql, poolPromise } = require('./database');
async function test() {
  try {
    const pool = await poolPromise;
    const res = await pool.request().query("SELECT COUNT(*) as count FROM Orders WHERE AssignedToUserID IS NULL AND Status = 'Assigned to Designer'");
    console.log('Unassigned Count:', res.recordset[0].count);
  } catch(e) {
    console.error(e);
  } finally {
    process.exit(0);
  }
}
test();

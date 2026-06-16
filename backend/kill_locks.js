const { sql, poolPromise } = require('./database');
async function fix() {
  try {
    const pool = await poolPromise;
    const res = await pool.request().query(`
      DECLARE @kill varchar(8000) = '';
      SELECT @kill = @kill + 'kill ' + CONVERT(varchar(5), session_id) + ';'
      FROM sys.dm_exec_requests
      WHERE blocking_session_id = 0 AND session_id IN (SELECT blocking_session_id FROM sys.dm_exec_requests WHERE blocking_session_id > 0);
      EXEC(@kill);
    `);
    console.log('Killed blocking sessions.');
    process.exit(0);
  } catch(e) {
    console.error(e.message);
    process.exit(1);
  }
}
fix();

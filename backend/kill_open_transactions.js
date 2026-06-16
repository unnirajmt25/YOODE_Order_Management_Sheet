const { sql, poolPromise } = require('./database');
async function fix() {
  try {
    const pool = await poolPromise;
    const res = await pool.request().query(`
      DECLARE @kill varchar(8000) = '';
      SELECT @kill = @kill + 'kill ' + CONVERT(varchar(5), session_id) + ';'
      FROM sys.dm_tran_session_transactions
      WHERE session_id <> @@SPID;
      
      IF @kill <> ''
      BEGIN
        EXEC(@kill);
      END
    `);
    console.log('Killed all sleeping sessions with open transactions.');
    process.exit(0);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
fix();

const { sql, poolPromise } = require('./database');

async function migrate() {
  try {
    const pool = await poolPromise;

    // Add DesignerName column to Orders if it doesn't exist
    await pool.request().query(`
      IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE Name = N'DesignerName' AND Object_ID = Object_ID(N'Orders'))
      BEGIN
        ALTER TABLE Orders ADD DesignerName VARCHAR(100) NULL;
        PRINT 'Added DesignerName column to Orders table.';
      END

      IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE Name = N'CSRName' AND Object_ID = Object_ID(N'Orders'))
      BEGIN
        ALTER TABLE Orders ADD CSRName VARCHAR(100) NULL;
        PRINT 'Added CSRName column to Orders table.';
      END

      IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE Name = N'QAName' AND Object_ID = Object_ID(N'Orders'))
      BEGIN
        ALTER TABLE Orders ADD QAName VARCHAR(100) NULL;
        PRINT 'Added QAName column to Orders table.';
      END
    `);

    console.log('Migration complete: DesignerName, CSRName, QAName columns ensured on Orders table.');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrate();

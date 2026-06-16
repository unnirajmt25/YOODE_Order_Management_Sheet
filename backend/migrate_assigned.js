const { sql, poolPromise } = require('./database');

async function migrate() {
  try {
    const pool = await poolPromise;
    console.log('Starting migration to alter AssignedToUserID...');

    // 1. Find the foreign key constraint name
    const queryFK = `
      SELECT CONSTRAINT_NAME
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
      WHERE TABLE_NAME = 'Orders' AND COLUMN_NAME = 'AssignedToUserID'
    `;
    const fkRes = await pool.request().query(queryFK);
    
    if (fkRes.recordset.length > 0) {
      const constraintName = fkRes.recordset[0].CONSTRAINT_NAME;
      console.log(`Found foreign key: ${constraintName}. Dropping it...`);
      await pool.request().query(`ALTER TABLE Orders DROP CONSTRAINT ${constraintName}`);
      console.log('Foreign key dropped successfully.');
    } else {
      console.log('No foreign key found for Orders.AssignedToUserID.');
    }

    // 2. Alter the column to VARCHAR(50)
    console.log('Altering column AssignedToUserID to VARCHAR(50)...');
    await pool.request().query('ALTER TABLE Orders ALTER COLUMN AssignedToUserID VARCHAR(50) NULL');
    console.log('Column altered successfully.');

    console.log('Migration complete.');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrate();

const { sql, poolPromise } = require('./database');
const bcrypt = require('bcryptjs');

async function migrate() {
  try {
    const pool = await poolPromise;
    console.log('Starting migration...');

    // 1. Add MobileNumber to Users if not exists
    await pool.request().query(`
      IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE Name = N'MobileNumber' AND Object_ID = Object_ID(N'Users'))
      BEGIN
        ALTER TABLE Users ADD MobileNumber VARCHAR(50);
      END
    `);
    console.log('Checked/Added MobileNumber column.');

    // 2. Add IsActive to Users if not exists
    await pool.request().query(`
      IF NOT EXISTS(SELECT 1 FROM sys.columns WHERE Name = N'IsActive' AND Object_ID = Object_ID(N'Users'))
      BEGIN
        ALTER TABLE Users ADD IsActive BIT DEFAULT 1;
      END
    `);
    console.log('Checked/Added IsActive column.');

    // 3. Add Admin role
    await pool.request().query(`
      IF NOT EXISTS (SELECT 1 FROM Roles WHERE RoleName = 'ADMIN')
      BEGIN
        INSERT INTO Roles (RoleName) VALUES ('ADMIN');
      END
    `);

    // 4. Create default admin user
    const roleRes = await pool.request().query("SELECT RoleID FROM Roles WHERE RoleName = 'ADMIN'");
    if (roleRes.recordset.length > 0) {
      const adminRoleId = roleRes.recordset[0].RoleID;
      
      const userRes = await pool.request().query("SELECT 1 FROM Users WHERE Username = 'admin'");
      if (userRes.recordset.length === 0) {
        const hash = await bcrypt.hash('admin123', 10);
        await pool.request()
          .input('username', sql.VarChar, 'admin')
          .input('hash', sql.VarChar, hash)
          .input('fullName', sql.VarChar, 'System Administrator')
          .input('email', sql.VarChar, 'admin@example.com')
          .input('roleId', sql.Int, adminRoleId)
          .input('mobile', sql.VarChar, '0000000000')
          .input('active', sql.Bit, 1)
          .query(`
            INSERT INTO Users (Username, PasswordHash, FullName, Email, RoleID, MobileNumber, IsActive)
            VALUES (@username, @hash, @fullName, @email, @roleId, @mobile, @active)
          `);
        console.log('Default admin user created successfully.');
      } else {
        console.log('Admin user already exists.');
      }
    }

    console.log('Migration complete.');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrate();

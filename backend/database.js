const sql = require('mssql/msnodesqlv8');
require('dotenv').config();

const config = {
    driver: 'ODBC Driver 17 for SQL Server',
    server: process.env.DB_SERVER || 'localhost\\SQLEXPRESS',
    database: process.env.DB_NAME || 'YoodeOrderSheet',
    options: {
        trustedConnection: true,
        encrypt: process.env.DB_ENCRYPT === 'true',
        trustServerCertificate: process.env.DB_TRUST_CERT !== 'false'
    }
};

const poolPromise = new sql.ConnectionPool(config)
  .connect()
  .then(pool => {
    console.log('Connected to MSSQL database.');
    
    // Create tables if they do not exist
    const createTables = `
      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Roles' and xtype='U')
      CREATE TABLE Roles (
          RoleID INT IDENTITY(1,1) PRIMARY KEY,
          RoleName VARCHAR(50) NOT NULL UNIQUE
      );

      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Users' and xtype='U')
      CREATE TABLE Users (
          UserID INT IDENTITY(1,1) PRIMARY KEY,
          Username VARCHAR(100) NOT NULL UNIQUE,
          PasswordHash VARCHAR(255) NOT NULL,
          PlainPassword VARCHAR(255) NULL,
          FullName VARCHAR(100),
          Email VARCHAR(100) UNIQUE,
          RoleID INT FOREIGN KEY REFERENCES Roles(RoleID),
          MobileNumber VARCHAR(20) NULL,
          CreatedAt DATETIME DEFAULT GETDATE(),
          IsActive BIT DEFAULT 1
      );

      IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Users') AND name = 'PlainPassword')
          ALTER TABLE Users ADD PlainPassword VARCHAR(255) NULL;

      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Products' and xtype='U')
      CREATE TABLE Products (
          ProductID INT IDENTITY(1,1) PRIMARY KEY,
          ProductName VARCHAR(255) NOT NULL,
          ProductCode VARCHAR(100) NOT NULL UNIQUE,
          ImageUrl VARCHAR(1000) NULL,
          Category VARCHAR(100) NULL,
          CreatedAt DATETIME DEFAULT GETDATE(),
          IsActive BIT DEFAULT 1
      );

      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Orders' and xtype='U')
      CREATE TABLE Orders (
          OrderID VARCHAR(50) PRIMARY KEY,
          Category VARCHAR(100),
          ProductName VARCHAR(255),
          ProductCode VARCHAR(100),
          Sleeve VARCHAR(50),
          Color VARCHAR(50),
          CustomerName VARCHAR(255),
          Phone VARCHAR(50),
          Email VARCHAR(100),
          Address TEXT,
          Notes TEXT,
          Status VARCHAR(50),
          OrderDate DATETIME DEFAULT GETDATE(),
          AssignedToUserID VARCHAR(50) NULL,
          DesignerName VARCHAR(100) NULL,
          CSRName VARCHAR(100) NULL,
          QAName VARCHAR(100) NULL
      );

      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='OrderSizes' and xtype='U')
      CREATE TABLE OrderSizes (
          SizeID INT IDENTITY(1,1) PRIMARY KEY,
          OrderID VARCHAR(50) FOREIGN KEY REFERENCES Orders(OrderID),
          Size VARCHAR(50),
          Quantity INT
      );

      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Attachments' and xtype='U')
      CREATE TABLE Attachments (
          AttachmentID INT IDENTITY(1,1) PRIMARY KEY,
          OrderID VARCHAR(50) FOREIGN KEY REFERENCES Orders(OrderID),
          Name VARCHAR(255),
          Url TEXT,
          Type VARCHAR(50)
      );

      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Proofs' and xtype='U')
      CREATE TABLE Proofs (
          ProofID INT IDENTITY(1,1) PRIMARY KEY,
          OrderID VARCHAR(50) FOREIGN KEY REFERENCES Orders(OrderID),
          Name VARCHAR(255),
          Url TEXT,
          UploadedByUserID INT NULL FOREIGN KEY REFERENCES Users(UserID),
          UploadedByName VARCHAR(100), -- For backward compatibility
          Timestamp DATETIME DEFAULT GETDATE()
      );

      IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Comments' and xtype='U')
      CREATE TABLE Comments (
          CommentID INT IDENTITY(1,1) PRIMARY KEY,
          OrderID VARCHAR(50) FOREIGN KEY REFERENCES Orders(OrderID),
          AuthorUserID INT NULL FOREIGN KEY REFERENCES Users(UserID),
          AuthorName VARCHAR(100), -- For backward compatibility
          Text TEXT,
          Timestamp DATETIME DEFAULT GETDATE()
      );
      
      -- Insert default roles if table is empty
      IF NOT EXISTS (SELECT 1 FROM Roles)
      BEGIN
          INSERT INTO Roles (RoleName) VALUES ('ADMIN'), ('CSR'), ('Designer'), ('QA');
      END
    `;
    
    return pool.request().query(createTables).then(async () => {
        console.log('MSSQL Tables Verified.');
        
        // Seed users if empty
        const userCountRes = await pool.request().query('SELECT COUNT(*) as count FROM Users');
        if (userCountRes.recordset[0].count === 0) {
            const bcrypt = require('bcryptjs');
            const hash = await bcrypt.hash('123', 8);
            await pool.request().query(`
                DECLARE @adminRoleId INT = (SELECT RoleID FROM Roles WHERE RoleName = 'ADMIN');
                DECLARE @csrRoleId INT = (SELECT RoleID FROM Roles WHERE RoleName = 'CSR');
                DECLARE @desRoleId INT = (SELECT RoleID FROM Roles WHERE RoleName = 'Designer');
                DECLARE @qaRoleId INT = (SELECT RoleID FROM Roles WHERE RoleName = 'QA');
                
                INSERT INTO Users (Username, PasswordHash, PlainPassword, FullName, Email, RoleID) VALUES
                ('admin', '${hash}', '123', 'System Admin', 'admin@example.com', @adminRoleId),
                ('csr', '${hash}', '123', 'Alex (CSR)', 'csr@example.com', @csrRoleId),
                ('designer', '${hash}', '123', 'Sarah (Designer)', 'designer@example.com', @desRoleId),
                ('qa', '${hash}', '123', 'John (QA)', 'qa@example.com', @qaRoleId);
            `);
            console.log('Default users seeded.');
        }

        return pool;
    });
  })
  .catch(err => {
      console.error('Database Connection Failed! Bad Config: ', err);
  });

module.exports = {
  sql, poolPromise
};

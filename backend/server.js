const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { sql, poolPromise } = require('./database');

const app = express();
const PORT = 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_key_change_in_prod';

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)){
    fs.mkdirSync(uploadsDir);
}

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token == null) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    if (req.user && !req.user.id && req.user.userId) {
      req.user.id = req.user.userId;
    }
    next();
  });
};

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_'))
  }
});
const upload = multer({ storage: storage });

const getFullOrder = async (id) => {
  try {
    const pool = await poolPromise;
    
    const orderResult = await pool.request()
      .input('id', sql.VarChar, id)
      .query(`
        SELECT o.*, p.ImageUrl as ProductImageUrl
        FROM Orders o
        LEFT JOIN Products p ON o.ProductCode = p.ProductCode
        WHERE o.OrderID = @id
      `);
      
    if (orderResult.recordset.length === 0) return null;
    const order = orderResult.recordset[0];
    
    const sizesResult = await pool.request()
      .input('id', sql.VarChar, id)
      .query('SELECT Size as size, Quantity as quantity FROM OrderSizes WHERE OrderID = @id');
      
    const filesResult = await pool.request()
      .input('id', sql.VarChar, id)
      .query('SELECT Name as name, Url as url, Type as type FROM Attachments WHERE OrderID = @id');
      
    const proofsResult = await pool.request()
      .input('id', sql.VarChar, id)
      .query('SELECT Name as name, Url as url, UploadedByName as uploadedBy, Timestamp as timestamp FROM Proofs WHERE OrderID = @id');
      
    const commentsResult = await pool.request()
      .input('id', sql.VarChar, id)
      .query('SELECT AuthorName as author, Text as text, Timestamp as timestamp FROM Comments WHERE OrderID = @id');
      
    const attachments = filesResult.recordset.filter(f => f.type === 'attachment');
    const voiceNoteRow = filesResult.recordset.find(f => f.type === 'voice');
    
    return {
      id: order.OrderID,
      category: order.Category,
      productName: order.ProductName,
      productCode: order.ProductCode,
      sleeve: order.Sleeve,
      color: order.Color,
      customerName: order.CustomerName,
      phone: order.Phone,
      email: order.Email,
      address: order.Address,
      notes: order.Notes,
      status: order.Status,
      date: order.OrderDate ? new Date(order.OrderDate).toISOString() : null,
      assignedTo: order.AssignedToUserID,
      assignedToName: order.AssignedToUserID,
      designerName: order.DesignerName || null,
      csrName: order.CSRName || null,
      qaName: order.QAName || null,
      productImageUrl: order.ProductImageUrl,
      sizes: sizesResult.recordset,
      attachments,
      voiceNote: voiceNoteRow ? { name: voiceNoteRow.name, url: voiceNoteRow.url } : null,
      proofs: proofsResult.recordset,
      comments: commentsResult.recordset
    };
  } catch (err) {
    console.error(err);
    return null;
  }
};

app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const pool = await poolPromise;
    
    const result = await pool.request()
      .input('username', sql.VarChar, username)
      .query(`
        SELECT u.UserID, u.Username, u.PasswordHash, u.FullName, r.RoleName 
        FROM Users u
        JOIN Roles r ON u.RoleID = r.RoleID
        WHERE u.Username = @username
      `);
      
    if (result.recordset.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const user = result.recordset[0];
    const match = await bcrypt.compare(password, user.PasswordHash);
    
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const formattedId = `${user.Username}-${user.FullName.substring(0, 2).toUpperCase()}`;

    const token = jwt.sign(
      { userId: user.UserID, username: user.Username, name: user.FullName, role: user.RoleName, formattedId },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({
      token,
      user: {
        id: user.UserID,
        username: user.Username,
        name: user.FullName,
        role: user.RoleName,
        formattedId
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/products', authenticateToken, async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT * FROM Products WHERE IsActive = 1 ORDER BY ProductCode');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/products', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' });
    const { ProductCode, ProductName, Category } = req.body;
    const pool = await poolPromise;
    await pool.request()
      .input('code', sql.VarChar, ProductCode)
      .input('name', sql.VarChar, ProductName)
      .input('category', sql.VarChar, Category)
      .query('INSERT INTO Products (ProductCode, ProductName, Category) VALUES (@code, @name, @category)');
    
    // Return the inserted product
    const newProduct = await pool.request().input('code', sql.VarChar, ProductCode).query('SELECT * FROM Products WHERE ProductCode = @code');
    res.json(newProduct.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/products/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' });
    const id = req.params.id;
    const { ProductCode, ProductName, Category } = req.body;
    const pool = await poolPromise;
    await pool.request()
      .input('id', sql.Int, id)
      .input('code', sql.VarChar, ProductCode)
      .input('name', sql.VarChar, ProductName)
      .input('category', sql.VarChar, Category)
      .query('UPDATE Products SET ProductCode = @code, ProductName = @name, Category = @category WHERE ProductID = @id');
    
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/products/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' });
    const id = req.params.id;
    const pool = await poolPromise;
    
    // Check if product is used in any orders first
    const productRes = await pool.request().input('id', sql.Int, id).query('SELECT ProductCode FROM Products WHERE ProductID = @id');
    if (productRes.recordset.length > 0) {
      const code = productRes.recordset[0].ProductCode;
      const orderRes = await pool.request().input('code', sql.VarChar, code).query('SELECT 1 FROM Orders WHERE ProductCode = @code');
      if (orderRes.recordset.length > 0) {
        return res.status(400).json({ error: 'Cannot delete product because it is associated with existing orders. You can set it to inactive instead.' });
      }
    }

    await pool.request()
      .input('id', sql.Int, id)
      .query('DELETE FROM Products WHERE ProductID = @id');
      
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/products/:code/image', authenticateToken, upload.single('image'), async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Forbidden: Admins only' });
    }
    const code = req.params.code;
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    
    const imageUrl = `/uploads/${req.file.filename}`;
    const pool = await poolPromise;
    
    await pool.request()
      .input('code', sql.VarChar, code)
      .input('url', sql.VarChar, imageUrl)
      .query('UPDATE Products SET ImageUrl = @url WHERE ProductCode = @code');
      
    res.json({ imageUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/roles', authenticateToken, async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT * FROM Roles');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/users/create', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Forbidden: Admins only' });
    }

    const { employeeId, fullName, mobNumber, email, roleId, status, password } = req.body;
    
    if (!employeeId || !fullName || !roleId || !password) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const pool = await poolPromise;
    const existing = await pool.request()
      .input('username', sql.VarChar, employeeId)
      .query('SELECT 1 FROM Users WHERE Username = @username');
      
    if (existing.recordset.length > 0) {
      return res.status(400).json({ error: 'Employee ID already exists' });
    }

    const hash = await bcrypt.hash(password, 10);

    await pool.request()
      .input('username', sql.VarChar, employeeId)
      .input('hash', sql.VarChar, hash)
      .input('plain', sql.VarChar, password)
      .input('fullName', sql.VarChar, fullName)
      .input('email', sql.VarChar, email || null)
      .input('roleId', sql.Int, parseInt(roleId))
      .input('mobile', sql.VarChar, mobNumber || null)
      .input('active', sql.Bit, status !== false ? 1 : 0)
      .query(`
        INSERT INTO Users (Username, PasswordHash, PlainPassword, FullName, Email, RoleID, MobileNumber, IsActive)
        VALUES (@username, @hash, @plain, @fullName, @email, @roleId, @mobile, @active)
      `);

    res.json({ message: 'User created successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/users', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Forbidden: Admins only' });
    }
    const pool = await poolPromise;
    const result = await pool.request().query(`
      SELECT u.UserID, u.Username, u.FullName, u.Email, u.RoleID, r.RoleName, u.MobileNumber, u.IsActive, u.PlainPassword
      FROM Users u
      JOIN Roles r ON u.RoleID = r.RoleID
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Forbidden: Admins only' });
    }
    const id = req.params.id;
    const { employeeId, fullName, mobNumber, email, roleId, status, password } = req.body;

    const pool = await poolPromise;

    const existing = await pool.request()
      .input('username', sql.VarChar, employeeId)
      .input('id', sql.Int, id)
      .query('SELECT 1 FROM Users WHERE Username = @username AND UserID != @id');
      
    if (existing.recordset.length > 0) {
      return res.status(400).json({ error: 'Employee ID already exists' });
    }

    let query = `
      UPDATE Users
      SET Username = @username,
          FullName = @fullName,
          Email = @email,
          RoleID = @roleId,
          MobileNumber = @mobile,
          IsActive = @active
    `;

    const request = pool.request()
      .input('id', sql.Int, id)
      .input('username', sql.VarChar, employeeId)
      .input('fullName', sql.VarChar, fullName)
      .input('email', sql.VarChar, email || null)
      .input('roleId', sql.Int, parseInt(roleId))
      .input('mobile', sql.VarChar, mobNumber || null)
      .input('active', sql.Bit, status !== false ? 1 : 0);

    if (password && password.trim() !== '') {
      const hash = await bcrypt.hash(password, 10);
      query += `, PasswordHash = @hash, PlainPassword = @plain`;
      request.input('hash', sql.VarChar, hash);
      request.input('plain', sql.VarChar, password);
    }

    query += ` WHERE UserID = @id`;

    await request.query(query);

    res.json({ message: 'User updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/orders', authenticateToken, async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query('SELECT OrderID as id FROM Orders ORDER BY OrderDate DESC, OrderID DESC');
    const orders = await Promise.all(result.recordset.map(r => getFullOrder(r.id)));
    res.json(orders);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/orders', authenticateToken, upload.any(), async (req, res) => {
  try {
      const data = req.body;
      const pool = await poolPromise;
      
      const date = new Date();
      const status = 'Assigned to Designer';

      const transaction = new sql.Transaction(pool);
      await transaction.begin();
      
      try {
          // Generate new YD- ID
          const counterUpdate = await (new sql.Request(transaction)).query(`
            UPDATE counter SET [Count] = [Count] + 1, timestamp = GETDATE() OUTPUT inserted.[Count]
          `);
          let currentCount = 0;
          if (counterUpdate.recordset && counterUpdate.recordset.length > 0) {
            currentCount = counterUpdate.recordset[0].Count;
          } else {
            await (new sql.Request(transaction)).query('INSERT INTO counter ([Count], timestamp) VALUES (1, GETDATE())');
            currentCount = 1;
          }
          const id = `YD-${String(currentCount).padStart(6, '0')}`;

          const request = new sql.Request(transaction);
          await request
            .input('id', sql.VarChar, id)
            .input('cat', sql.VarChar, data.category)
            .input('pName', sql.VarChar, data.productName)
            .input('pCode', sql.VarChar, data.productCode)
            .input('sleeve', sql.VarChar, data.sleeve)
            .input('color', sql.VarChar, data.color)
            .input('cName', sql.VarChar, data.customerName)
            .input('phone', sql.VarChar, data.phone)
            .input('email', sql.VarChar, data.email)
            .input('addr', sql.VarChar(sql.MAX), data.address)
            .input('notes', sql.VarChar(sql.MAX), data.notes)
            .input('status', sql.VarChar, status)
            .input('date', sql.DateTime, date)
            .input('csrName', sql.VarChar, req.user.name)
            .query(`INSERT INTO Orders 
                (OrderID, Category, ProductName, ProductCode, Sleeve, Color, CustomerName, Phone, Email, Address, Notes, Status, OrderDate, AssignedToUserID, CSRName) 
                VALUES (@id, @cat, @pName, @pCode, @sleeve, @color, @cName, @phone, @email, @addr, @notes, @status, @date, NULL, @csrName)`);

          let sizes = [];
          try { sizes = JSON.parse(data.sizes); } catch(e){}
          for (const s of sizes) {
              const sr = new sql.Request(transaction);
              await sr
                .input('id', sql.VarChar, id)
                .input('size', sql.VarChar, s.size || '')
                .input('qty', sql.Int, parseInt(s.quantity, 10) || 0)
                .query('INSERT INTO OrderSizes (OrderID, Size, Quantity) VALUES (@id, @size, @qty)');
          }

          if (req.files) {
              for (const f of req.files) {
                  const url = `/uploads/${f.filename}`;
                  const isVoice = f.fieldname === 'voiceNote';
                  const ar = new sql.Request(transaction);
                  await ar
                    .input('id', sql.VarChar, id)
                    .input('name', sql.VarChar, f.originalname)
                    .input('url', sql.VarChar(sql.MAX), url)
                    .input('type', sql.VarChar, isVoice ? 'voice' : 'attachment')
                    .query('INSERT INTO Attachments (OrderID, Name, Url, Type) VALUES (@id, @name, @url, @type)');
              }
          }

          const cr = new sql.Request(transaction);
          await cr
            .input('id', sql.VarChar, id)
            .input('author', sql.VarChar, 'System')
            .input('text', sql.VarChar(sql.MAX), 'Order created and sent to design queue.')
            .input('time', sql.DateTime, new Date())
            .query('INSERT INTO Comments (OrderID, AuthorName, Text, Timestamp) VALUES (@id, @author, @text, @time)');

          await transaction.commit();
          
          const order = await getFullOrder(id);
          res.json(order);
      } catch (err) {
          try { await transaction.rollback(); } catch(e){}
          if (err.message && err.message.includes('PRIMARY KEY')) {
              throw new Error(`Order ID '${id}' already exists in the system. Please use a unique ID.`);
          }
          throw err;
      }
  } catch (e) {
      res.status(500).json({ error: e.message });
  }
});

app.delete('/api/orders/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Forbidden: Admins only' });
    }

    const id = req.params.id;
    const pool = await poolPromise;
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      // Cascading deletes
      await (new sql.Request(transaction)).input('id', sql.VarChar, id).query('DELETE FROM OrderSizes WHERE OrderID = @id');
      await (new sql.Request(transaction)).input('id', sql.VarChar, id).query('DELETE FROM Attachments WHERE OrderID = @id');
      await (new sql.Request(transaction)).input('id', sql.VarChar, id).query('DELETE FROM Proofs WHERE OrderID = @id');
      await (new sql.Request(transaction)).input('id', sql.VarChar, id).query('DELETE FROM Comments WHERE OrderID = @id');
      
      const result = await (new sql.Request(transaction)).input('id', sql.VarChar, id).query('DELETE FROM Orders WHERE OrderID = @id');
      
      if (result.rowsAffected[0] === 0) {
        throw new Error('Order not found');
      }

      await transaction.commit();
      res.json({ message: 'Order permanently deleted' });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/orders/:id/status', authenticateToken, async (req, res) => {
  try {
      const { status, assignedTo, comment } = req.body;
      const id = req.params.id;
      const pool = await poolPromise;
      
      const request = pool.request()
          .input('id', sql.VarChar, id)
          .input('status', sql.VarChar, status);

      let query = 'UPDATE Orders SET Status = @status WHERE OrderID = @id';

      if (assignedTo !== undefined) {
          query = 'UPDATE Orders SET Status = @status, AssignedToUserID = @assignedTo WHERE OrderID = @id';
          request.input('assignedTo', sql.VarChar, assignedTo);
      }

      // Save QAName when status changes to QA Review
      if (status === 'QA Review') {
          query = query.replace('WHERE', ', QAName = @qaName WHERE');
          request.input('qaName', sql.VarChar, req.user.name);
      }

      await request.query(query);

      if (comment) {
          await pool.request()
              .input('id', sql.VarChar, id)
              .input('author', sql.VarChar, comment.author)
              .input('text', sql.VarChar(sql.MAX), comment.text)
              .input('time', sql.DateTime, new Date())
              .query('INSERT INTO Comments (OrderID, AuthorName, Text, Timestamp) VALUES (@id, @author, @text, @time)');
      }

      const order = await getFullOrder(id);
      res.json(order);
  } catch (e) {
      res.status(500).json({ error: e.message });
  }
});

app.post('/api/orders/assign-next', authenticateToken, async (req, res) => {
  try {
      const pool = await poolPromise;
      const transaction = new sql.Transaction(pool);
      await transaction.begin();

      try {
          // Find the oldest unassigned job
          // Note: ORDER BY OrderDate ASC gets the oldest first
          const findRequest = new sql.Request(transaction);
          const findResult = await findRequest.query(`
              SELECT TOP 1 OrderID 
              FROM Orders 
              WHERE AssignedToUserID IS NULL 
              AND Status = 'Assigned to Designer'
              ORDER BY OrderDate ASC
          `);

          if (findResult.recordset.length === 0) {
              await transaction.rollback();
              return res.status(404).json({ error: 'No unassigned jobs available' });
          }

          const id = findResult.recordset[0].OrderID;

          // Assign to current user using formatted ID
          const updateRequest = new sql.Request(transaction);
          await updateRequest
              .input('id', sql.VarChar, id)
              .input('userId', sql.VarChar, req.user.formattedId)
              .input('designerName', sql.VarChar, req.user.name)
              .query(`
                  UPDATE Orders 
                  SET AssignedToUserID = @userId, DesignerName = @designerName 
                  WHERE OrderID = @id
              `);

          // Add a comment
          const commentRequest = new sql.Request(transaction);
          await commentRequest
              .input('id', sql.VarChar, id)
              .input('author', sql.VarChar, req.user.name)
              .input('text', sql.VarChar(sql.MAX), `Order pulled from queue and assigned to ${req.user.name}.`)
              .input('time', sql.DateTime, new Date())
              .query('INSERT INTO Comments (OrderID, AuthorName, Text, Timestamp) VALUES (@id, @author, @text, @time)');

          await transaction.commit();

          const order = await getFullOrder(id);
          res.json(order);
      } catch (err) {
          await transaction.rollback();
          throw err;
      }
  } catch (e) {
      res.status(500).json({ error: e.message });
  }
});

app.post('/api/orders/:id/comments', authenticateToken, async (req, res) => {
  try {
      const { author, text } = req.body;
      const id = req.params.id;
      const pool = await poolPromise;
      
      await pool.request()
          .input('id', sql.VarChar, id)
          .input('author', sql.VarChar, author)
          .input('text', sql.VarChar(sql.MAX), text)
          .input('time', sql.DateTime, new Date())
          .query('INSERT INTO Comments (OrderID, AuthorName, Text, Timestamp) VALUES (@id, @author, @text, @time)');
          
      const order = await getFullOrder(id);
      res.json(order);
  } catch (e) {
      res.status(500).json({ error: e.message });
  }
});

app.post('/api/orders/:id/proofs', authenticateToken, upload.single('proof'), async (req, res) => {
  try {
      const { uploadedBy } = req.body;
      const id = req.params.id;
      const url = `/uploads/${req.file.filename}`;
      const pool = await poolPromise;
      
      await pool.request()
          .input('id', sql.VarChar, id)
          .input('name', sql.VarChar, req.file.originalname)
          .input('url', sql.VarChar(sql.MAX), url)
          .input('uploadedBy', sql.VarChar, uploadedBy)
          .input('time', sql.DateTime, new Date())
          .query('INSERT INTO Proofs (OrderID, Name, Url, UploadedByName, Timestamp) VALUES (@id, @name, @url, @uploadedBy, @time)');
          
      const order = await getFullOrder(id);
      res.json(order);
  } catch (e) {
      res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

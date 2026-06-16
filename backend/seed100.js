const { poolPromise, sql } = require('./database');

async function seed() {
    try {
        const pool = await poolPromise;
        console.log('Seeding 10,000 orders. This may take a moment...');

        for (let i = 1; i <= 10000; i++) {
            const orderId = `TEST-${Date.now()}-${i}`;
            const customerName = `Mock Customer ${i}`;
            const productName = `Mock Product ${i % 5}`;
            const statusOptions = ['Assigned to Designer', 'Revision Required', 'QA Review', 'Approved', 'Proof Sent to Customer'];
            const status = statusOptions[i % statusOptions.length];
            const date = new Date(Date.now() - Math.floor(Math.random() * 10000000000));

            await pool.request()
                .input('id', sql.VarChar, orderId)
                .input('cat', sql.VarChar, 'Mock Category')
                .input('pName', sql.VarChar, productName)
                .input('pCode', sql.VarChar, 'MOCK-123')
                .input('sleeve', sql.VarChar, 'Half')
                .input('color', sql.VarChar, 'Blue')
                .input('cName', sql.VarChar, customerName)
                .input('phone', sql.VarChar, '1234567890')
                .input('email', sql.VarChar, `mock${i}@example.com`)
                .input('addr', sql.VarChar(sql.MAX), '123 Mock St')
                .input('notes', sql.VarChar(sql.MAX), 'Mock notes')
                .input('status', sql.VarChar, status)
                .input('date', sql.DateTime, date)
                .query(`INSERT INTO Orders 
                    (OrderID, Category, ProductName, ProductCode, Sleeve, Color, CustomerName, Phone, Email, Address, Notes, Status, OrderDate, AssignedToUserID) 
                    VALUES (@id, @cat, @pName, @pCode, @sleeve, @color, @cName, @phone, @email, @addr, @notes, @status, @date, NULL)`);

            // Add some mock sizes
            await pool.request()
                .input('id', sql.VarChar, orderId)
                .input('size', sql.VarChar, 'M')
                .input('qty', sql.Int, 2)
                .query('INSERT INTO OrderSizes (OrderID, Size, Quantity) VALUES (@id, @size, @qty)');

            if (i % 1000 === 0) {
                console.log(`Inserted ${i} orders...`);
            }
        }
        console.log('Done seeding 10,000 orders!');
        process.exit(0);
    } catch (err) {
        console.error('Error seeding:', err);
        process.exit(1);
    }
}

seed();

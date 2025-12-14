
// 1. Import necessary libraries
import express from 'express';
import mysql from 'mysql2/promise';
import sqlite3 from 'sqlite3';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

// 2. Initialize the Express application
const app = express();
const PORT = process.env.PORT || 3001; // Use environment port or default

// 3. Configure Middleware
app.use(cors()); // This allows your React app to talk to this server
app.use(express.json()); // This allows the server to understand JSON request bodies

// 4. Database setup - Detect Electron environment for SQLite
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isElectron = process.env.ELECTRON_RUN_AS_NODE === '1';
const isDevelopment = process.env.NODE_ENV !== 'production';

let db;
let dbType = 'mysql'; // Default to MySQL

// MySQL Configuration (for web deployment)
const mysqlConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'rabeya_pharma_db'
};

// Initialize SQLite for Electron apps
function initSQLite() {
    try {
        // Determine where to store the database
        const userDataPath = isElectron
            ? path.join(process.resourcesPath || path.dirname(process.execPath), '..', 'data')
            : path.join(__dirname, '..', 'electron-data');

        // Ensure directory exists
        if (!fs.existsSync(userDataPath)) {
            fs.mkdirSync(userDataPath, { recursive: true });
        }

        const dbPath = path.join(userDataPath, 'rabeya-pharma.db');

        console.log('Initializing SQLite database at:', dbPath);
        db = new Database(dbPath);

        // Enable foreign keys and WAL mode for better performance
        db.pragma('foreign_keys = ON');
        db.pragma('journal_mode = WAL');
        db.pragma('synchronous = NORMAL');
        db.pragma('cache_size = -64000'); // 64MB cache

        dbType = 'sqlite';
        console.log('✅ SQLite database initialized successfully');
    } catch (error) {
        console.error('❌ SQLite initialization failed:', error);
        throw error;
    }
}

// Initialize database based on environment
function initDatabase() {
    if (isElectron || process.env.FORCE_SQLITE === 'true') {
        try {
            initSQLite();
        } catch (error) {
            console.log('Falling back to MySQL...');
            dbType = 'mysql';
        }
    } else {
        dbType = 'mysql';
    }
    console.log(`Using ${dbType} database`);
}

// Initialize database connection
initDatabase();

// --- HELPER: Standard Response Wrapper ---
const sendResponse = (res, data, message = 'Success') => {
    res.json({ success: true, message, data });
};

const sendError = (res, error, status = 500) => {
    console.error(error);
    res.status(status).json({ success: false, message: error.message || 'Internal Server Error' });
};

// --- API ENDPOINTS ---

// GET: Initial Data (Bootstrap the application)
app.get('/api/all-data', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);

        // Fetch all data from database in parallel for better performance
        const [
            [settingsRows],
            [users],
            [stores],
            [products],
            [customers],
            [sales],
            [suppliers],
            [purchases],
            // Add more as needed
        ] = await Promise.all([
            connection.execute('SELECT * FROM settings'),
            connection.execute('SELECT id, name, email, role, is_active, avatar_url, custom_fields FROM users WHERE deleted_at IS NULL'),
            connection.execute('SELECT id, name FROM stores WHERE deleted_at IS NULL'),
            connection.execute('SELECT * FROM products WHERE deleted_at IS NULL'),
            connection.execute('SELECT * FROM customers WHERE deleted_at IS NULL'),
            connection.execute('SELECT * FROM sales WHERE deleted_at IS NULL LIMIT 100'), // Limit sales to prevent huge response
            connection.execute('SELECT id, company, name, opening_balance FROM suppliers WHERE deleted_at IS NULL'),
            connection.execute('SELECT id, invoice_id, total_cost, paid_amount FROM purchases WHERE deleted_at IS NULL'),
        ]);

        // Convert settings to object format
        const settings = settingsRows.reduce((acc, row) => {
            try { acc[row.setting_key] = JSON.parse(row.setting_value); }
            catch (e) { acc[row.setting_key] = row.setting_value; }
            return acc;
        }, {});

        // Load product variations and batches for each product
        for (let product of products) {
            const [variations] = await connection.execute(
                'SELECT * FROM product_variations WHERE product_id = ? AND deleted_at IS NULL',
                [product.id]
            );
            for (let variation of variations) {
                const [batches] = await connection.execute(
                    'SELECT * FROM batches WHERE variation_id = ? AND deleted_at IS NULL ORDER BY expiry_date',
                    [variation.id]
                );
                variation.batches = batches;
            }
            product.variations = variations;
        }

        // Load sale products for recent sales
        for (let sale of sales) {
            const [products] = await connection.execute(
                'SELECT * FROM sale_products WHERE sale_id = ?',
                [sale.id]
            );
            sale.products = products;
        }

        // The frontend expects the data in this specific JSON structure
        const allData = {
            settings,
            users,
            stores,
            products,
            customers,
            sales,
            suppliers,
            purchases,
            // Empty arrays for missing data
            customerGroups: [],
            categories: [],
            manufacturers: [],
            units: [],
            discounts: [],
            subscriptions: [],
            reminders: [],
            stockEntries: [],
            stockAdjustments: [],
            stockTransfers: [],
            customerPayments: [],
            supplierPayments: [],
            saleReturns: [],
            purchaseReturns: [],
            expenseCategories: [],
            auditLogs: [],
            licenses: [],
            prescriptions: [],
            customFieldDefinitions: [],
            attendanceRecords: [],
            shifts: [],
            appointments: [],
            institutionalClients: [],
            invoices: [],
            pendingPickups: [],
            controlledSubstanceLog: [],
            compoundingFormulas: [],
            compoundedProductLogs: [],
            mtmCases: [],
            clinicalInterventions: [],
            communicationWorkflows: [],
            navConfig: [], // Will load from file system
            // Empty data for complex objects
            expenses: [],
            communicationWorkflows: [],
            permissions: {},
            trashedProducts: [],
            trashedCustomers: [],
            trashedSales: [],
            trashedSuppliers: [],
            trashedExpenses: [],
            trashedUsers: []
        };

        res.json(allData);

    } catch (error) {
        console.error("Database query failed for /all-data:", error);
        // Fallback: serve localStorage-like empty data structure if DB not available
        const fallbackData = {
            settings: {},
            users: [],
            stores: [],
            products: [],
            customers: [],
            sales: [],
            suppliers: [],
            purchases: [],
            customerGroups: [],
            categories: [],
            manufacturers: [],
            units: [],
            discounts: [],
            subscriptions: [],
            reminders: [],
            stockEntries: [],
            stockAdjustments: [],
            stockTransfers: [],
            customerPayments: [],
            supplierPayments: [],
            saleReturns: [],
            purchaseReturns: [],
            expenseCategories: [],
            auditLogs: [],
            licenses: [],
            prescriptions: [],
            customFieldDefinitions: [],
            attendanceRecords: [],
            shifts: [],
            appointments: [],
            institutionalClients: [],
            invoices: [],
            pendingPickups: [],
            controlledSubstanceLog: [],
            compoundingFormulas: [],
            compoundedProductLogs: [],
            mtmCases: [],
            clinicalInterventions: [],
            communicationWorkflows: [],
            expenses: [],
            navConfig: [],
            permissions: {},
            trashedProducts: [],
            trashedCustomers: [],
            trashedSales: [],
            trashedSuppliers: [],
            trashedExpenses: [],
            trashedUsers: []
        };
        res.json(fallbackData);
    } finally {
        if (connection) await connection.end();
    }
});

// --- SETTINGS ENDPOINTS ---

// GET: Fetch System Settings
app.get('/api/settings', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.execute('SELECT * FROM settings');
        const settings = rows.reduce((acc, row) => {
            try { acc[row.setting_key] = JSON.parse(row.setting_value); }
            catch (e) { acc[row.setting_key] = row.setting_value; }
            return acc;
        }, {});
        sendResponse(res, settings);
    } catch (error) {
        sendError(res, error);
    } finally {
        if (connection) await connection.end();
    }
});

// POST: Update System Settings
app.post('/api/settings', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        const settings = req.body; 

        // Use a transaction to ensure all settings save or none do
        await connection.beginTransaction();

        for (const [key, value] of Object.entries(settings)) {
            // Convert objects/booleans to string for storage
            const stringValue = typeof value === 'object' || typeof value === 'boolean' 
                ? JSON.stringify(value) 
                : String(value);

            // UPSERT (Insert or Update if exists)
            await connection.execute(
                `INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) 
                 ON DUPLICATE KEY UPDATE setting_value = ?`,
                [key, stringValue, stringValue]
            );
        }

        await connection.commit();
        sendResponse(res, settings, 'Settings updated successfully');
    } catch (error) {
        if (connection) await connection.rollback();
        sendError(res, error);
    } finally {
        if (connection) await connection.end();
    }
});

// ------------ USERS ENDPOINTS ------------

// GET: Get all users
app.get('/api/users', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.execute(
            'SELECT id, name, email, role, is_active, avatar_url, custom_fields, deleted_at, created_at, updated_at FROM users WHERE deleted_at IS NULL ORDER BY created_at DESC'
        );
        sendResponse(res, rows);
    } catch (error) {
        sendError(res, error);
    } finally {
        if (connection) await connection.end();
    }
});

// POST: Create new user
app.post('/api/users', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        const userData = req.body;

        const [result] = await connection.execute(
            'INSERT INTO users (id, name, email, password, role, is_active, avatar_url, custom_fields) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [userData.id, userData.name, userData.email, userData.password || null,
             userData.role || 'cashier', userData.is_active !== false, userData.avatar_url || null,
             JSON.stringify(userData.custom_fields || {})]
        );

        sendResponse(res, { id: userData.id, ...userData }, 'User created successfully');
    } catch (error) {
        sendError(res, error);
    } finally {
        if (connection) await connection.end();
    }
});

// PUT: Update user
app.put('/api/users/:id', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        const userData = req.body;

        await connection.execute(
            'UPDATE users SET name = ?, email = ?, password = ?, role = ?, is_active = ?, avatar_url = ?, custom_fields = ? WHERE id = ?',
            [userData.name, userData.email, userData.password || null, userData.role,
             userData.is_active !== false, userData.avatar_url || null,
             JSON.stringify(userData.custom_fields || {}), req.params.id]
        );

        sendResponse(res, userData, 'User updated successfully');
    } catch (error) {
        sendError(res, error);
    } finally {
        if (connection) await connection.end();
    }
});

// DELETE: Delete user (soft delete)
app.delete('/api/users/:id', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);

        await connection.execute(
            'UPDATE users SET deleted_at = NOW() WHERE id = ?',
            [req.params.id]
        );

        sendResponse(res, null, 'User deleted successfully');
    } catch (error) {
        sendError(res, error);
    } finally {
        if (connection) await connection.end();
    }
});

// ------------ PRODUCTS ENDPOINTS ------------

// GET: Get all products
app.get('/api/products', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);

        // Get products with their variations and batches
        const [products] = await connection.execute(
            'SELECT * FROM products WHERE deleted_at IS NULL ORDER BY created_at DESC'
        );

        for (let product of products) {
            // Get variations for each product
            const [variations] = await connection.execute(
                'SELECT * FROM product_variations WHERE product_id = ? AND deleted_at IS NULL ORDER BY name',
                [product.id]
            );

            // Get batches for each variation
            for (let variation of variations) {
                const [batches] = await connection.execute(
                    'SELECT * FROM batches WHERE variation_id = ? AND deleted_at IS NULL ORDER BY expiry_date',
                    [variation.id]
                );
                variation.batches = batches;
            }

            product.variations = variations;
        }

        sendResponse(res, products);
    } catch (error) {
        sendError(res, error);
    } finally {
        if (connection) await connection.end();
    }
});

// POST: Create new product
app.post('/api/products', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        const productData = req.body;

        await connection.beginTransaction();

        // Insert main product
        await connection.execute(
            'INSERT INTO products (id, name, brand, generic_name, strength, dosage_form, medicine_type, shelf_location, is_taxable, tax_rate, is_controlled, custom_fields) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [productData.id, productData.name, productData.brand || null, productData.generic_name || null,
             productData.strength || null, productData.dosage_form || null, productData.medicine_type || 'Generic',
             productData.shelf_location || null, productData.is_taxable || false, productData.tax_rate || 0,
             productData.is_controlled || false, JSON.stringify(productData.custom_fields || {})]
        );

        // Insert variations and batches
        for (let variation of productData.variations || []) {
            await connection.execute(
                'INSERT INTO product_variations (id, product_id, name, sku, mrp, cost_price, reorder_point, custom_fields) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                [variation.id, productData.id, variation.name, variation.sku || null, variation.mrp || 0,
                 variation.cost_price || 0, variation.reorder_point || 0,
                 JSON.stringify(variation.custom_fields || {})]
            );

            // Insert batches
            for (let batch of variation.batches || []) {
                await connection.execute(
                    'INSERT INTO batches (id, variation_id, batch_number, expiry_date, cost_price, stock_by_store, custom_fields) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [batch.id, variation.id, batch.batch_number || null, batch.expiry_date || null,
                     batch.cost_price || 0, JSON.stringify(batch.stock_by_store || {}),
                     JSON.stringify(batch.custom_fields || {})]
                );
            }
        }

        await connection.commit();
        sendResponse(res, productData, 'Product created successfully');
    } catch (error) {
        if (connection) await connection.rollback();
        sendError(res, error);
    } finally {
        if (connection) await connection.end();
    }
});

// PUT: Update product
app.put('/api/products/:id', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        const productData = req.body;

        await connection.beginTransaction();

        // Update main product
        await connection.execute(
            'UPDATE products SET name = ?, brand = ?, generic_name = ?, strength = ?, dosage_form = ?, medicine_type = ?, shelf_location = ?, is_taxable = ?, tax_rate = ?, is_controlled = ?, custom_fields = ? WHERE id = ?',
            [productData.name, productData.brand || null, productData.generic_name || null,
             productData.strength || null, productData.dosage_form || null, productData.medicine_type || 'Generic',
             productData.shelf_location || null, productData.is_taxable || false, productData.tax_rate || 0,
             productData.is_controlled || false, JSON.stringify(productData.custom_fields || {}),
             req.params.id]
        );

        // For simplicity, we'll update this later with full variation/batch management
        await connection.commit();
        sendResponse(res, productData, 'Product updated successfully');
    } catch (error) {
        if (connection) await connection.rollback();
        sendError(res, error);
    } finally {
        if (connection) await connection.end();
    }
});

// DELETE: Delete product
app.delete('/api/products/:id', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        await connection.execute('UPDATE products SET deleted_at = NOW() WHERE id = ?', [req.params.id]);
        sendResponse(res, null, 'Product deleted successfully');
    } catch (error) {
        sendError(res, error);
    } finally {
        if (connection) await connection.end();
    }
});

// ------------ CUSTOMERS ENDPOINTS ------------

// GET: Get all customers
app.get('/api/customers', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.execute(
            'SELECT id, custom_id, name, phone, email, address, business_name, tax_number, group_id, pay_term, join_date, opening_balance, credit_limit, loyalty_points, custom_fields, deleted_at, created_at, updated_at FROM customers WHERE deleted_at IS NULL ORDER BY created_at DESC'
        );
        sendResponse(res, rows);
    } catch (error) {
        sendError(res, error);
    } finally {
        if (connection) await connection.end();
    }
});

// POST: Create new customer
app.post('/api/customers', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        const customerData = req.body;

        await connection.execute(
            'INSERT INTO customers (id, custom_id, name, phone, email, address, business_name, tax_number, group_id, pay_term, join_date, opening_balance, credit_limit, loyalty_points, custom_fields) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [customerData.id, customerData.custom_id || null, customerData.name, customerData.phone || null,
             customerData.email || null, customerData.address || null, customerData.business_name || null,
             customerData.tax_number || null, customerData.group_id || null, customerData.pay_term || null,
             customerData.join_date || null, customerData.opening_balance || 0, customerData.credit_limit || 0,
             customerData.loyalty_points || 0, JSON.stringify(customerData.custom_fields || {})]
        );

        sendResponse(res, customerData, 'Customer created successfully');
    } catch (error) {
        sendError(res, error);
    } finally {
        if (connection) await connection.end();
    }
});

// PUT: Update customer
app.put('/api/customers/:id', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        const customerData = req.body;

        await connection.execute(
            'UPDATE customers SET custom_id = ?, name = ?, phone = ?, email = ?, address = ?, business_name = ?, tax_number = ?, group_id = ?, pay_term = ?, join_date = ?, opening_balance = ?, credit_limit = ?, loyalty_points = ?, custom_fields = ? WHERE id = ?',
            [customerData.custom_id || null, customerData.name, customerData.phone || null,
             customerData.email || null, customerData.address || null, customerData.business_name || null,
             customerData.tax_number || null, customerData.group_id || null, customerData.pay_term || null,
             customerData.join_date || null, customerData.opening_balance || 0, customerData.credit_limit || 0,
             customerData.loyalty_points || 0, JSON.stringify(customerData.custom_fields || {}),
             req.params.id]
        );

        sendResponse(res, customerData, 'Customer updated successfully');
    } catch (error) {
        sendError(res, error);
    } finally {
        if (connection) await connection.end();
    }
});

// DELETE: Delete customer
app.delete('/api/customers/:id', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        await connection.execute('UPDATE customers SET deleted_at = NOW() WHERE id = ?', [req.params.id]);
        sendResponse(res, null, 'Customer deleted successfully');
    } catch (error) {
        sendError(res, error);
    } finally {
        if (connection) await connection.end();
    }
});

// ------------ SALES ENDPOINTS ------------

// GET: Get all sales
app.get('/api/sales', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);

        // Get sales with their products
        const [sales] = await connection.execute(
            'SELECT * FROM sales WHERE deleted_at IS NULL ORDER BY created_at DESC'
        );

        for (let sale of sales) {
            const [products] = await connection.execute(
                'SELECT * FROM sale_products WHERE sale_id = ? ORDER BY medicine_name',
                [sale.id]
            );
            sale.products = products;
        }

        sendResponse(res, sales);
    } catch (error) {
        sendError(res, error);
    } finally {
        if (connection) await connection.end();
    }
});

// POST: Create new sale
app.post('/api/sales', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        const saleData = req.body;

        await connection.beginTransaction();

        // Insert sale
        await connection.execute(
            'INSERT INTO sales (id, invoice_id, date, store_id, customer_id, customer_name, subtotal, discount_code, discount_amount, redeemed_points, redeemed_amount, tax_amount, amount, total_paid, payment_method, payment_status, status, shipping_status, sold_by, custom_fields) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [saleData.id, saleData.invoice_id, saleData.date, saleData.store_id || null, saleData.customer_id || null,
             saleData.customer_name || null, saleData.subtotal || 0, saleData.discount_code || null,
             saleData.discount_amount || 0, saleData.redeemed_points || 0, saleData.redeemed_amount || 0,
             saleData.tax_amount || 0, saleData.amount || 0, saleData.total_paid || 0,
             saleData.payment_method || 'Cash', saleData.payment_status || 'Paid',
             saleData.status || 'Completed', saleData.shipping_status || 'Pending',
             saleData.sold_by || null, JSON.stringify(saleData.custom_fields || {})]
        );

        // Insert sale products
        for (let product of saleData.products || []) {
            await connection.execute(
                'INSERT INTO sale_products (id, sale_id, medicine_id, medicine_name, variation_id, variation_name, quantity, unit_price, unit_cost, is_verified, verified_by, verified_by_name, verified_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [product.id, saleData.id, product.medicine_id, product.medicine_name, product.variation_id,
                 product.variation_name, product.quantity, product.unit_price, product.unit_cost,
                 product.is_verified || false, product.verified_by || null, product.verified_by_name || null,
                 product.verified_at || null]
            );
        }

        await connection.commit();
        sendResponse(res, saleData, 'Sale created successfully');
    } catch (error) {
        if (connection) await connection.rollback();
        sendError(res, error);
    } finally {
        if (connection) await connection.end();
    }
});

// PUT: Update sale
app.put('/api/sales/:id', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        const saleData = req.body;

        await connection.execute(
            'UPDATE sales SET customer_name = ?, discount_code = ?, discount_amount = ?, redeemed_points = ?, redeemed_amount = ?, tax_amount = ?, amount = ?, total_paid = ?, payment_method = ?, payment_status = ?, status = ?, shipping_status = ?, sold_by = ?, custom_fields = ? WHERE id = ?',
            [saleData.customer_name || null, saleData.discount_code || null, saleData.discount_amount || 0,
             saleData.redeemed_points || 0, saleData.redeemed_amount || 0, saleData.tax_amount || 0,
             saleData.amount || 0, saleData.total_paid || 0, saleData.payment_method || 'Cash',
             saleData.payment_status || 'Paid', saleData.status || 'Completed', saleData.shipping_status || 'Pending',
             saleData.sold_by || null, JSON.stringify(saleData.custom_fields || {}), req.params.id]
        );

        sendResponse(res, saleData, 'Sale updated successfully');
    } catch (error) {
        sendError(res, error);
    } finally {
        if (connection) await connection.end();
    }
});

// 6. Start the server
app.listen(PORT, () => {
    console.log(`✅ Backend server is running at http://localhost:${PORT}`);
});

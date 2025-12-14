
import mysql from 'mysql2/promise';

// MySQL Configuration for Vercel serverless
const mysqlConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'rabeya_pharma_db',
    connectTimeout: 60000,
    acquireTimeout: 60000,
    timeout: 60000,
};

// Helper functions
const sendResponse = (data, message = 'Success') => {
    return {
        success: true,
        message,
        data
    };
};

const sendError = (error, status = 500) => {
    console.error(error);
    return {
        success: false,
        message: error.message || 'Internal Server Error'
    };
};

export default async function handler(req, res) {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    let connection;
    try {
        // Create database connection for serverless function
        connection = await mysql.createConnection(mysqlConfig);

        // GET: Initial Data (Bootstrap the application)
        if (req.method === 'GET') {
            // Fetch all data from database in parallel for better performance
            const [
                [settingsRows],
                [users],
                [stores],
                [products],
                [customers],
                [sales]
            ] = await Promise.all([
                connection.execute('SELECT * FROM settings'),
                connection.execute('SELECT id, name, email, role, is_active, avatar_url, custom_fields FROM users WHERE deleted_at IS NULL'),
                connection.execute('SELECT id, name FROM stores WHERE deleted_at IS NULL'),
                connection.execute('SELECT * FROM products WHERE deleted_at IS NULL LIMIT 50'),
                connection.execute('SELECT * FROM customers WHERE deleted_at IS NULL LIMIT 100'),
                connection.execute('SELECT * FROM sales WHERE deleted_at IS NULL LIMIT 50'),
            ]);

            // Convert settings to object format
            const settings = settingsRows.reduce((acc, row) => {
                try { acc[row.setting_key] = JSON.parse(row.setting_value); }
                catch (e) { acc[row.setting_key] = row.setting_value; }
                return acc;
            }, {});

            const allData = {
                settings: settings || {},
                users: users || [],
                stores: stores || [],
                products: products || [],
                customers: customers || [],
                sales: sales || []
            };

            return res.status(200).json(sendResponse(allData));
        }

    } catch (error) {
        console.error("Database error:", error);
        return res.status(500).json(sendError(error));
    } finally {
        if (connection) await connection.end();
    }
}

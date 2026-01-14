const mysql = require('mysql2/promise');

const dbConfig = {
    host: process.env.DB_HOST || 'review-db',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'review_db'
};

const pool = mysql.createPool(dbConfig);

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function initDb() {
    let connected = false;

    const tableQuery = `
        CREATE TABLE IF NOT EXISTS reviews (
            id INT AUTO_INCREMENT PRIMARY KEY,
            course_id INT NOT NULL,
            rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
            review_text TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `;

    while (!connected) {
        try {
            console.log("⏳ Memeriksa koneksi database review...");
            const connection = await pool.getConnection();
            await connection.query(tableQuery);
            console.log("✅ Database & tabel reviews siap digunakan!");
            connection.release();
            connected = true;
        } catch (err) {
            console.error(
                "❌ Database belum siap, mencoba lagi dalam 5 detik...",
                err.message
            );
            await delay(5000);
        }
    }
}

initDb();

module.exports = pool;

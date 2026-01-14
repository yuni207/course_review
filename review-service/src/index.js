const express = require('express');
const cors = require('cors');
const db = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;

/**
 * POST /reviews
 * Menambahkan review & rating kursus
 */
app.post('/reviews', async (req, res) => {
    const { course_id, rating, review_text } = req.body;

    if (!course_id || !rating || !review_text) {
        return res.status(400).json({
            status: 'error',
            message: 'Semua field wajib diisi'
        });
    }

    if (rating < 1 || rating > 5) {
        return res.status(400).json({
            status: 'error',
            message: 'Rating harus antara 1 sampai 5'
        });
    }

    try {
        const [result] = await db.query(
            'INSERT INTO reviews (course_id, rating, review_text) VALUES (?, ?, ?)',
            [course_id, rating, review_text]
        );

        res.status(201).json({
            status: 'success',
            message: 'Review berhasil ditambahkan',
            data: {
                id: result.insertId,
                course_id,
                rating,
                review_text
            }
        });
    } catch (err) {
        res.status(500).json({
            status: 'error',
            message: 'Gagal menyimpan review',
            detail: err.message
        });
    }
});

/**
 * GET /reviews/:course_id
 * Menampilkan seluruh review dari satu kursus
 */
app.get('/reviews/:course_id', async (req, res) => {
    const { course_id } = req.params;

    try {
        const [rows] = await db.query(
            'SELECT * FROM reviews WHERE course_id = ?',
            [course_id]
        );

        res.json({
            status: 'success',
            data: rows
        });
    } catch (err) {
        res.status(500).json({
            status: 'error',
            message: 'Gagal mengambil data review',
            detail: err.message
        });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Review Service running on port ${PORT}`);
});

const express = require('express');
const cors = require('cors');
const path = require('path');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

async function initializeDatabase() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS attendance (
                id SERIAL PRIMARY KEY,
                roll VARCHAR(50) NOT NULL,
                time TIMESTAMP NOT NULL,
                received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log(' Database initialized successfully');
    } catch (error) {
        console.error(' Database initialization error:', error);
    }
}

initializeDatabase();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/records', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, roll, time, received_at FROM attendance ORDER BY time DESC'
        );
        console.log(`[GET] Fetching ${result.rows.length} records`);
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching records:', error);
        res.status(500).json({ error: 'Failed to fetch records' });
    }
});

app.post('/records', async (req, res) => {
    try {
        const { roll, time } = req.body;

        if (!roll) {
            return res.status(400).json({ 
                error: 'Roll number is required' 
            });
        }

        const timestamp = time || new Date().toISOString();
        const rollUpper = roll.trim().toUpperCase();

        const result = await pool.query(
            'INSERT INTO attendance (roll, time) VALUES ($1, $2) RETURNING *',
            [rollUpper, timestamp]
        );

        const newRecord = result.rows[0];
        console.log(`[POST]  Attendance marked: ${rollUpper} at ${timestamp}`);
        
        res.status(201).json({
            success: true,
            message: 'Attendance recorded successfully',
            record: newRecord
        });

    } catch (error) {
        console.error('Error adding record:', error);
        res.status(500).json({ 
            success: false,
            error: 'Failed to add record' 
        });
    }
});

app.delete('/records', async (req, res) => {
    try {
        const countResult = await pool.query('SELECT COUNT(*) FROM attendance');
        const count = parseInt(countResult.rows[0].count);
        
        await pool.query('DELETE FROM attendance');
        
        console.log(`[DELETE] Cleared ${count} records`);
        res.json({ 
            success: true,
            message: `Successfully deleted ${count} records` 
        });
    } catch (error) {
        console.error('Error deleting records:', error);
        res.status(500).json({ 
            success: false,
            error: 'Failed to delete records' 
        });
    }
});

app.get('/health', async (req, res) => {
    try {
        const result = await pool.query('SELECT COUNT(*) FROM attendance');
        res.json({ 
            status: 'ok',
            database: 'connected',
            recordCount: parseInt(result.rows[0].count),
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            database: 'disconnected',
            error: error.message
        });
    }
});

app.get('/test-add', async (req, res) => {
    try {
        const result = await pool.query(
            'INSERT INTO attendance (roll, time) VALUES ($1, $2) RETURNING *',
            ['21CS045', new Date().toISOString()]
        );
        res.json({ 
            message: 'Test record added',
            record: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} with PostgreSQL`);
});

process.on('SIGTERM', async () => {
    await pool.end();
    process.exit(0);
});

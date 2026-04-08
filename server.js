const express = require('express');
const path = require('path');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json()); // To parse JSON bodies
app.use(express.static(path.join(__dirname))); // Serve frontend files

// API routes

// 1. Auth Endpoint
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.get(`SELECT id, username FROM users WHERE username = ? AND password = ?`, [username, password], (err, row) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        if (row) {
            res.json({ success: true, user: row.username, message: 'Login successful' });
        } else {
            res.status(401).json({ success: false, error: 'Invalid credentials' });
        }
    });
});

// 2. Fetch Exam Questions
app.get('/api/questions', (req, res) => {
    db.all(`SELECT id, question, options, correct_index FROM questions`, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        // Format the questions back to what the frontend expects
        const questions = rows.map(r => ({
            id: r.id,
            q: r.question,
            options: JSON.parse(r.options),
            correct: r.correct_index
        }));
        res.json({ success: true, questions });
    });
});

// 3. Submit Exam
app.post('/api/submit', (req, res) => {
    const {
        user, correct, wrong, skipped, total, percent,
        integrity, faceAlerts, tabSwitches, timeTaken, date
    } = req.body;

    const query = `
        INSERT INTO results (
            user, correct, wrong, skipped, total, percent, 
            integrity, faceAlerts, tabSwitches, timeTaken, date
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.run(query, [
        user, correct, wrong, skipped, total, percent,
        integrity, faceAlerts, tabSwitches, timeTaken, date
    ], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Failed to save results' });
        }
        // Return the newly created Result ID
        res.json({ success: true, resultId: this.lastID });
    });
});

// 4. Get Result by ID
app.get('/api/result/:id', (req, res) => {
    const resultId = req.params.id;
    db.get(`SELECT * FROM results WHERE id = ?`, [resultId], (err, row) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        if (row) {
            res.json({ success: true, result: row });
        } else {
            res.status(404).json({ success: false, error: 'Result not found' });
        }
    });
});

// Default root route to index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`ExamGuard AI Pro Backend running at http://localhost:${PORT}`);
    console.log(`Please visit http://localhost:${PORT} in your browser.`);
});

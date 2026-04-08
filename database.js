const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Connect to SQLite Database
const dbPath = path.resolve(__dirname, 'examguard.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Could not connect to database', err);
    } else {
        console.log('Connected to SQLite database.');
        initDb();
    }
});

function initDb() {
    db.serialize(() => {
        // Users Table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            password TEXT
        )`);

        // Insert default users if none exist
        db.get("SELECT COUNT(*) AS count FROM users", (err, row) => {
            if (row.count === 0) {
                const insertUser = db.prepare("INSERT INTO users (username, password) VALUES (?, ?)");
                insertUser.run('student', '1234');
                insertUser.run('student1', 'pass1');
                insertUser.run('demo', 'demo123');
                insertUser.finalize();
                console.log('Inserted default demo users.');
            }
        });

        // Questions Table
        db.run(`CREATE TABLE IF NOT EXISTS questions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            question TEXT,
            options TEXT,
            correct_index INTEGER
        )`);

        // Insert default questions if none exist
        db.get("SELECT COUNT(*) AS count FROM questions", (err, row) => {
            if (row.count === 0) {
                const questions = [
                    { q: "What is Machine Learning?", options: ["A subset of Artificial Intelligence where systems learn from data", "A hardware component used in servers", "A networking protocol for internet communication", "A programming language used for web development"], correct: 0 },
                    { q: "What is the primary purpose of AI proctoring in online exams?", options: ["To increase internet connection speed", "To monitor students and prevent cheating using computer vision", "To automatically generate exam question papers", "To grade open-ended essay questions"], correct: 1 },
                    { q: "Which JavaScript API allows websites to access the webcam?", options: ["localStorage.getWebcam()", "document.getCamera()", "navigator.mediaDevices.getUserMedia()", "window.cameraAccess.start()"], correct: 2 },
                    { q: "What does face-api.js primarily enable in a web application?", options: ["Creating 3D facial avatars for gaming", "Face detection and recognition using deep learning in the browser", "Storing facial images in a database", "Compressing image files for faster loading"], correct: 1 },
                    { q: "Which of the following is NOT a violation detected by AI proctoring?", options: ["Multiple faces visible in the frame", "Tab switching during the exam", "Typing speed greater than 60 WPM", "Student face going out of frame"], correct: 2 },
                    { q: "What is the document.visibilitychange event used for in proctoring?", options: ["Changing the font size of documents", "Detecting when a user switches browser tabs or minimizes the window", "Tracking mouse cursor movement on the page", "Monitoring keyboard shortcuts used by the student"], correct: 1 },
                    { q: "Which neural network architecture is most commonly used for face detection?", options: ["Recurrent Neural Network (RNN)", "Convolutional Neural Network (CNN)", "Generative Adversarial Network (GAN)", "Long Short-Term Memory (LSTM)"], correct: 1 },
                    { q: "What does WebRTC stand for?", options: ["Web Real-Time Communication", "Web Remote Traffic Control", "Web Rendering Text Content", "Web Request Transfer Code"], correct: 0 },
                    { q: "What happens when the integrity score drops to zero in AI proctoring?", options: ["The exam continues normally without any change", "The student receives extra time as compensation", "The exam is flagged for manual review or terminated", "All previous answers are deleted"], correct: 2 },
                    { q: "Which storage mechanism is used server-side in this updated version?", options: ["IndexedDB", "sessionStorage", "SQLite Database", "Local File System"], correct: 2 }
                ];

                const insertQ = db.prepare("INSERT INTO questions (question, options, correct_index) VALUES (?, ?, ?)");
                questions.forEach(q => {
                    insertQ.run(q.q, JSON.stringify(q.options), q.correct);
                });
                insertQ.finalize();
                console.log('Inserted default exam questions.');
            }
        });

        // Results Table
        db.run(`CREATE TABLE IF NOT EXISTS results (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user TEXT,
            correct INTEGER,
            wrong INTEGER,
            skipped INTEGER,
            total INTEGER,
            percent INTEGER,
            integrity INTEGER,
            faceAlerts INTEGER,
            tabSwitches INTEGER,
            timeTaken INTEGER,
            date TEXT
        )`);
    });
}

module.exports = db;

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3080;
const DB_PATH = path.join(__dirname, 'highscores.db');

// Serve static files from the current directory
app.use(express.static(__dirname));
app.use(express.json());

// Initialize database
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to the highscores database.');
    db.run(`CREATE TABLE IF NOT EXISTS highscores (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              score INTEGER NOT NULL,
              date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )`);
  }
});

// API endpoint to get high scores
app.get('/api/highscores', (req, res) => {
  db.all(`SELECT * FROM highscores ORDER BY score DESC LIMIT 10`, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ highscores: rows });
  });
});

// API endpoint to save a high score
app.post('/api/highscores', (req, res) => {
  const { score } = req.body;
  if (score === undefined || score === null) {
    res.status(400).json({ error: 'Score is required' });
    return;
  }
  db.run(`INSERT INTO highscores (score) VALUES (?)`, [score], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id: this.lastID, score });
  });
});

// Serve the game
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
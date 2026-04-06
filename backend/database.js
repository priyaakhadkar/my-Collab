const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'collabspace.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');

    db.run(`
      CREATE TABLE IF NOT EXISTS PROJECT (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_name TEXT UNIQUE,
        project_description TEXT,
        summary TEXT,
        features TEXT,
        workflow TEXT,
        risks TEXT,
        suggestions TEXT
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS TEAM_MEMBER (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id INTEGER,
        member_name TEXT,
        role TEXT,
        FOREIGN KEY (project_id) REFERENCES PROJECT (id)
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS TASK (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id INTEGER,
        role TEXT,
        task_title TEXT,
        task_details TEXT,
        resources TEXT,
        status TEXT DEFAULT 'Pending',
        deadline TEXT DEFAULT '',
        FOREIGN KEY (project_id) REFERENCES PROJECT (id)
      )
    `);
  }
});

module.exports = db;

import Database from 'better-sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';

const dbPath = path.resolve(process.cwd(), 'smart_helpdesk.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'user', 'staff')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    priority TEXT NOT NULL CHECK(priority IN ('low', 'medium', 'high')),
    status TEXT NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending', 'In Progress', 'Resolved')),
    submitted_by INTEGER NOT NULL,
    assigned_to INTEGER,
    attachment_name TEXT,
    attachment_path TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(submitted_by) REFERENCES users(id),
    FOREIGN KEY(assigned_to) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS status_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_id INTEGER NOT NULL,
    status TEXT NOT NULL,
    changed_by INTEGER NOT NULL,
    comment TEXT,
    changed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
    FOREIGN KEY(changed_by) REFERENCES users(id)
  );
`);

// Dynamic Alter Migration
try {
  db.exec("ALTER TABLE tickets ADD COLUMN attachment_name TEXT");
} catch (e) {}
try {
  db.exec("ALTER TABLE tickets ADD COLUMN attachment_path TEXT");
} catch (e) {}

// Helper to seed data if users table is empty
const seedDatabase = db.transaction(() => {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount === 0) {
    console.log('Seeding default Admin user...');
    const insertUser = db.prepare(`
      INSERT OR IGNORE INTO users (name, email, password, role)
      VALUES (?, ?, ?, ?)
    `);

    const adminHash = bcrypt.hashSync('admin123', 10);
    insertUser.run('Admin', 'admin@gmail.com', adminHash, 'admin');

    console.log('Database seeding complete.');
  }
});

try {
  seedDatabase();
} catch (e) {
  // If there's a unique constraint or database busy error, it means another worker is seeding or already seeded
  console.log('Database already seeding or seeded:', e.message);
}

export default db;

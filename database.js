// Database Setup and Models
// SQLite database for CMS content storage

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'portfolio.db');
const db = new sqlite3.Database(dbPath);

// Initialize database tables
function initDatabase() {
    return new Promise((resolve, reject) => {
        db.serialize(() => {
            // Admin users table
            db.run(`
                CREATE TABLE IF NOT EXISTS admins (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    username TEXT UNIQUE NOT NULL,
                    password TEXT NOT NULL,
                    email TEXT,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `);

            // About section content
            db.run(`
                CREATE TABLE IF NOT EXISTS about (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    title TEXT,
                    description TEXT,
                    stats_json TEXT,
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `);

            // Skills table
            db.run(`
                CREATE TABLE IF NOT EXISTS skills (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    description TEXT,
                    icon TEXT,
                    category TEXT,
                    order_index INTEGER DEFAULT 0,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `);

            // Projects table
            db.run(`
                CREATE TABLE IF NOT EXISTS projects (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    title TEXT NOT NULL,
                    description TEXT,
                    image_url TEXT,
                    tags_json TEXT,
                    project_url TEXT,
                    github_url TEXT,
                    order_index INTEGER DEFAULT 0,
                    featured BOOLEAN DEFAULT 0,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `);

            // Contact information
            db.run(`
                CREATE TABLE IF NOT EXISTS contact_info (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    email TEXT,
                    phone TEXT,
                    location TEXT,
                    linkedin_url TEXT,
                    github_url TEXT,
                    twitter_url TEXT,
                    whatsapp_number TEXT,
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `);

            // Hero section
            db.run(`
                CREATE TABLE IF NOT EXISTS hero (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT,
                    title TEXT,
                    subtitle TEXT,
                    description TEXT,
                    profile_image_url TEXT,
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `);

            // Contact form messages (store submissions)
            db.run(`
                CREATE TABLE IF NOT EXISTS messages (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    email TEXT NOT NULL,
                    subject TEXT,
                    message TEXT NOT NULL,
                    read BOOLEAN DEFAULT 0,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `);

            // Create default admin user if none exists
            db.get('SELECT COUNT(*) as count FROM admins', (err, row) => {
                if (err) {
                    console.error('Error checking admins:', err);
                    reject(err);
                    return;
                }

                if (row.count === 0) {
                    // Default admin: username: admin, password: admin123 (change this!)
                    const defaultPassword = bcrypt.hashSync('admin123', 10);
                    db.run(
                        'INSERT INTO admins (username, password, email) VALUES (?, ?, ?)',
                        ['admin', defaultPassword, 'admin@example.com'],
                        (err) => {
                            if (err) {
                                console.error('Error creating default admin:', err);
                                reject(err);
                            } else {
                                console.log('✅ Default admin created: username=admin, password=admin123');
                                console.log('⚠️  IMPORTANT: Change the default password after first login!');
                                resolve();
                            }
                        }
                    );
                } else {
                    resolve();
                }
            });
        });
    });
}

// Initialize on module load
initDatabase().catch(console.error);

module.exports = db;


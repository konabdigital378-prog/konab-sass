import Database from 'better-sqlite3';
import path from 'path';

const dbPath = process.env.DATABASE_URL || path.join(process.cwd(), 'fasocoder.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

export function initDb() {
  // Universities (Tenants)
  db.exec(`
    CREATE TABLE IF NOT EXISTS universities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      location TEXT,
      logo_url TEXT,
      subscription_status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Users with Roles
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      first_name TEXT,
      last_name TEXT,
      role TEXT CHECK(role IN ('SUPER_ADMIN', 'UNIVERSITY_ADMIN', 'CLUB_ADMIN', 'MEMBER')) NOT NULL,
      university_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (university_id) REFERENCES universities(id) ON DELETE SET NULL
    )
  `);

  // Clubs
  db.exec(`
    CREATE TABLE IF NOT EXISTS clubs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      logo_url TEXT,
      university_id INTEGER NOT NULL,
      admin_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (university_id) REFERENCES universities(id) ON DELETE CASCADE,
      FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `);

  // Club Memberships
  db.exec(`
    CREATE TABLE IF NOT EXISTS memberships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      club_id INTEGER NOT NULL,
      status TEXT CHECK(status IN ('PENDING', 'APPROVED', 'REJECTED')) DEFAULT 'PENDING',
      member_number TEXT UNIQUE,
      qr_code_data TEXT,
      joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (club_id) REFERENCES clubs(id) ON DELETE CASCADE
    )
  `);

  // Events / Hackathons
  db.exec(`
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      type TEXT CHECK(type IN ('HACKATHON', 'WORKSHOP', 'MEETING', 'OTHER')),
      start_date DATETIME,
      end_date DATETIME,
      club_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (club_id) REFERENCES clubs(id) ON DELETE CASCADE
    )
  `);

  // Event Participations
  db.exec(`
    CREATE TABLE IF NOT EXISTS event_participations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      points INTEGER DEFAULT 0,
      attended BOOLEAN DEFAULT FALSE,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Posts / News
  db.exec(`
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT,
      media_url TEXT,
      media_type TEXT,
      club_id INTEGER NOT NULL,
      author_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (club_id) REFERENCES clubs(id) ON DELETE CASCADE,
      FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Seeding if empty
  const userCount: any = db.prepare("SELECT COUNT(*) as count FROM users").get();
  if (userCount.count === 0) {
    console.log('Seeding database...');
    const bcrypt = require('bcryptjs');
    const hashedPassword = bcrypt.hashSync('password', 10);

    // 1. Create University
    const uni = db.prepare("INSERT INTO universities (name, slug, location) VALUES (?, ?, ?)").run(
      'Université Aube Nouvelle',
      'u-aube-nouvelle',
      'Bobo-Dioulasso, Burkina Faso'
    );
    const uniId = uni.lastInsertRowid;

    // 2. Create Super Admin
    db.prepare("INSERT INTO users (email, password, first_name, last_name, role) VALUES (?, ?, ?, ?, ?)").run(
      'admin@fasocoder.bf',
      hashedPassword,
      'Admin',
      'FasoCoder',
      'SUPER_ADMIN'
    );

    // 3. Create University Admin
    db.prepare("INSERT INTO users (email, password, first_name, last_name, role, university_id) VALUES (?, ?, ?, ?, ?, ?)").run(
      'admin@u-aube.bf',
      hashedPassword,
      'Responsable',
      'Campus',
      'UNIVERSITY_ADMIN',
      uniId
    );

    // 4. Create Club
    const club = db.prepare("INSERT INTO clubs (name, description, university_id) VALUES (?, ?, ?)").run(
      'Club Faso Coder',
      'Club d\'excellence en informatique et entrepreneuriat numérique.',
      uniId
    );
    const clubId = club.lastInsertRowid;

    // 5. Create Club Admin
    const clubAdmin = db.prepare("INSERT INTO users (email, password, first_name, last_name, role, university_id) VALUES (?, ?, ?, ?, ?, ?)").run(
      'president@fasocoder.bf',
      hashedPassword,
      'Président',
      'Club',
      'CLUB_ADMIN',
      uniId
    );
    db.prepare("UPDATE clubs SET admin_id = ? WHERE id = ?").run(clubAdmin.lastInsertRowid, clubId);

    // 6. Create a Member
    const member = db.prepare("INSERT INTO users (email, password, first_name, last_name, role, university_id) VALUES (?, ?, ?, ?, ?, ?)").run(
      'moussa@student.bf',
      hashedPassword,
      'Moussa',
      'Traoré',
      'MEMBER',
      uniId
    );
    
    // 7. Create Membership
    db.prepare("INSERT INTO memberships (user_id, club_id, status, member_number) VALUES (?, ?, ?, ?)").run(
      member.lastInsertRowid,
      clubId,
      'APPROVED',
      'FC-827361'
    );
    console.log('Seeding complete.');
  }
}

export default db;

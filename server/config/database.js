const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '..', '..', 'data', 'social_analytics.db');
let db = null;

async function getDatabase() {
  if (db) return db;

  const dataDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  db.run('PRAGMA foreign_keys = ON');
  return db;
}

function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    const dataDir = path.dirname(DB_PATH);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, buffer);
  }
}

// Auto-save every 30 seconds
setInterval(() => {
  saveDatabase();
}, 30000);

// Save on process exit
process.on('exit', () => saveDatabase());
process.on('SIGINT', () => { saveDatabase(); process.exit(); });
process.on('SIGTERM', () => { saveDatabase(); process.exit(); });

async function initializeDatabase() {
  const db = await getDatabase();

  // 1. Users Table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'analyst',
      department TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);

  // 2. Social Media Posts Table
  db.run(`
    CREATE TABLE IF NOT EXISTS social_posts (
      id TEXT PRIMARY KEY,
      post_id TEXT UNIQUE NOT NULL,
      platform TEXT NOT NULL,
      author_username TEXT NOT NULL,
      author_name TEXT NOT NULL,
      author_followers INTEGER NOT NULL DEFAULT 0,
      content TEXT NOT NULL,
      media_type TEXT NOT NULL DEFAULT 'text',
      hashtags TEXT,
      likes_count INTEGER NOT NULL DEFAULT 0,
      shares_count INTEGER NOT NULL DEFAULT 0,
      comments_count INTEGER NOT NULL DEFAULT 0,
      views_count INTEGER NOT NULL DEFAULT 0,
      engagement_rate REAL NOT NULL DEFAULT 0.0,
      sentiment_score REAL NOT NULL DEFAULT 0.0,
      sentiment_label TEXT NOT NULL DEFAULT 'Neutral',
      published_at TEXT NOT NULL,
      scraped_at TEXT DEFAULT (datetime('now'))
    )
  `);

  // 3. Scraper Jobs / Logs Table
  db.run(`
    CREATE TABLE IF NOT EXISTS scraper_jobs (
      id TEXT PRIMARY KEY,
      keyword TEXT NOT NULL,
      platform TEXT NOT NULL DEFAULT 'All',
      post_count INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'completed',
      runtime_seconds REAL DEFAULT 1.25,
      output_file TEXT,
      log_output TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);

  // 4. Influencers / Creators Table
  db.run(`
    CREATE TABLE IF NOT EXISTS influencers (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      platform TEXT NOT NULL,
      followers INTEGER NOT NULL DEFAULT 0,
      avg_engagement_rate REAL NOT NULL DEFAULT 0.0,
      tier TEXT NOT NULL DEFAULT 'Macro',
      verified INTEGER DEFAULT 1,
      category TEXT DEFAULT 'Technology & AI',
      bio TEXT
    )
  `);

  // 5. Activity / Audit Trail Table
  db.run(`
    CREATE TABLE IF NOT EXISTS activity_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      username TEXT,
      user_name TEXT,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      description TEXT,
      timestamp TEXT DEFAULT (datetime('now'))
    )
  `);

  saveDatabase();
  console.log('✅ Social Media Analytics Database initialized successfully');
  return db;
}

// ─── Query Helpers ─────────────────────────────────────────────

function queryAll(sql, params = []) {
  if (!db) throw new Error('Database not initialized');
  const stmt = db.prepare(sql);
  if (params.length > 0) stmt.bind(params);
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

function queryOne(sql, params = []) {
  if (!db) throw new Error('Database not initialized');
  const stmt = db.prepare(sql);
  if (params.length > 0) stmt.bind(params);
  let result = null;
  if (stmt.step()) {
    result = stmt.getAsObject();
  }
  stmt.free();
  return result;
}

function runStmt(sql, params = []) {
  if (!db) throw new Error('Database not initialized');
  db.run(sql, params);
  saveDatabase();
}

module.exports = {
  getDatabase,
  initializeDatabase,
  saveDatabase,
  queryAll,
  queryOne,
  runStmt,
};

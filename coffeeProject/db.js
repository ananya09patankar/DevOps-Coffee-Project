import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

let dbPromise = null;
let lastDbFile = null;

export async function getDb() {
  const dbFile = process.env.DB_FILE || 'orders.db';

  // If DB_FILE changed, reset cached connection
  if (dbFile !== lastDbFile) {
    dbPromise = null;
    lastDbFile = dbFile;
  }

  if (!dbPromise) {
    dbPromise = open({
      filename: dbFile,
      driver: sqlite3.Database,
    });

    const db = await dbPromise;

    await db.exec(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        coffeeId INTEGER NOT NULL,
        coffeeName TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        total REAL NOT NULL,
        createdAt TEXT NOT NULL
      );
    `);

    return db;
  }

  return dbPromise;
}

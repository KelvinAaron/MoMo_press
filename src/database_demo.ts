import SQLite from 'react-native-sqlite-storage';

SQLite.DEBUG(true);
SQLite.enablePromise(true);

export const getDBConnection = async () => {
  const db = await SQLite.openDatabase({ name: 'mmoney.db', location: 'default' });
  // Enable foreign key constraints
  await db.executeSql('PRAGMA foreign_keys = ON;');
  return db;
};

export const createTables = async (db: SQLite.SQLiteDatabase) => {
  // Users
  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS Users (
      user_id TEXT PRIMARY KEY,
      password TEXT
    );
  `);

  // Categories
  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS Categories (
      category_id TEXT PRIMARY KEY,
      category TEXT CHECK(category IN (
        'Money Transfers',
        'Mtn Bundles',
        'Merchant',
        'Bank Transfers',
        'Utilities',
        'Agent',
        'Others'
      ))
    );
  `);

  // Transactions
  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS Transactions (
      transaction_id TEXT PRIMARY KEY,
      user_id TEXT,
      amount REAL,
      message TEXT,
      contact TEXT,
      transaction_type TEXT CHECK(transaction_type IN ('Debit', 'Credit')),
      category_id TEXT,
      date TEXT,
      description TEXT,
      FOREIGN KEY(user_id) REFERENCES Users(user_id),
      FOREIGN KEY(category_id) REFERENCES Categories(category_id)
    );
  `);

  // Recent Contacts
  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS RecentContacts (
      contact TEXT PRIMARY KEY
    );
  `);

  // Settings
  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS Settings (
      user_id TEXT PRIMARY KEY,
      theme TEXT CHECK(theme IN ('Dark', 'White')),
      general_spending REAL,
      general_spending_limit REAL,
      money_transfer_spending REAL,
      money_transfer_limit REAL,
      mtn_bundle_spending REAL,
      mtn_bundle_limit REAL,
      merchant_spending REAL,
      merchant_limit REAL,
      bank_transfer_spending REAL,
      bank_transfer_limit REAL,
      utilities_spending REAL,
      utility_limit REAL,
      agent_spending REAL,
      agent_limit REAL,
      others_spending REAL,
      others_limit REAL,
      FOREIGN KEY(user_id) REFERENCES Users(user_id)
    );
  `);

  // Alerts
  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS Alerts (
      alert_id TEXT PRIMARY KEY,
      user_id TEXT,
      message TEXT,
      date TEXT,
      FOREIGN KEY(user_id) REFERENCES Users(user_id)
    );
  `);

  // Analytics
  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS Analytics (
      analytics_id TEXT PRIMARY KEY,
      user_id TEXT,
      date TEXT,
      avg_monthly_spending REAL,
      avg_received REAL,
      FOREIGN KEY(user_id) REFERENCES Users(user_id)
    );
  `);
};

const mysql = require("mysql2/promise");
const dotenv = require("dotenv");

const isTestDb = process.env.NODE_ENV === "test-db";

dotenv.config({
  path: isTestDb ? ".env.test" : ".env",
  override: isTestDb,
  quiet: true,
});

if (isTestDb && process.env.DB_NAME !== "product_store_test") {
  throw new Error("Database tests must use product_store_test");
}

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: true } : undefined,

  waitForConnections: true,
  connectionLimit: 10,
  connectTimeout: 10000,
});

module.exports = db;

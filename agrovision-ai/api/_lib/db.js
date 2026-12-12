const mysql = require('mysql2/promise');
const { Pool: PgPool } = require('pg');

let pool;
let dialect;
let schemaReady = false;
let schemaPromise = null;

function detectDialect() {
  if (dialect) return dialect;
  const dbUrl = (process.env.DATABASE_URL || '').trim().toLowerCase();
  const explicit = (process.env.DB_DIALECT || '').trim().toLowerCase();

  if (explicit === 'postgres' || explicit === 'postgresql') {
    dialect = 'postgres';
  } else if (explicit === 'mysql') {
    dialect = 'mysql';
  } else if (dbUrl.startsWith('postgres://') || dbUrl.startsWith('postgresql://')) {
    dialect = 'postgres';
  } else if (process.env.PGHOST) {
    dialect = 'postgres';
  } else {
    dialect = 'mysql';
  }
  return dialect;
}

function shouldUsePgSsl(connectionString) {
  if (process.env.PGSSL === 'false' || process.env.DATABASE_SSL === 'false') {
    return false;
  }
  if (process.env.PGSSL === 'true' || process.env.DATABASE_SSL === 'true') {
    return { rejectUnauthorized: false };
  }
  const lower = String(connectionString || '').toLowerCase();
  if (lower.includes('sslmode=require') || lower.includes('.render.com')) {
    return { rejectUnauthorized: false };
  }
  return false;
}

function getPool() {
  if (pool) return pool;

  const activeDialect = detectDialect();
  const databaseUrl = (process.env.DATABASE_URL || '').trim();

  if (activeDialect === 'postgres') {
    const config = databaseUrl
      ? {
          connectionString: databaseUrl,
          max: 10,
          ssl: shouldUsePgSsl(databaseUrl),
        }
      : {
          host: process.env.PGHOST || '127.0.0.1',
          port: Number(process.env.PGPORT || 5432),
          user: process.env.PGUSER || 'postgres',
          password: process.env.PGPASSWORD || '',
          database: process.env.PGDATABASE || 'agrovision_db',
          max: 10,
          ssl: shouldUsePgSsl(''),
        };
    pool = new PgPool(config);
    return pool;
  }

  if (databaseUrl) {
    pool = mysql.createPool({
      uri: databaseUrl,
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      ssl: process.env.MYSQL_SSL === 'false' ? undefined : { rejectUnauthorized: false },
    });
  } else {
    const config = {
      host: process.env.MYSQL_HOST || process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.MYSQL_PORT || process.env.DB_PORT || 3306),
      user: process.env.MYSQL_USER || process.env.DB_USERNAME || 'root',
      password: process.env.MYSQL_PASSWORD || process.env.DB_PASSWORD || '',
      database: process.env.MYSQL_DATABASE || process.env.DB_NAME || 'agrovision_db',
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      charset: 'utf8mb4',
    };
    if (process.env.MYSQL_SSL === 'true') {
      config.ssl = { rejectUnauthorized: false };
    }
    pool = mysql.createPool(config);
  }

  return pool;
}

function toPgPlaceholders(sql) {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

async function query(sql, params = []) {
  const p = getPool();
  if (detectDialect() === 'postgres') {
    const res = await p.query(toPgPlaceholders(sql), params);
    return res.rows;
  }
  const [rows] = await p.query(sql, params);
  return rows;
}

async function insertAndReturn(table, columns, values) {
  const p = getPool();
  const colsSql = columns.join(', ');
  if (detectDialect() === 'postgres') {
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
    const sql = `INSERT INTO ${table} (${colsSql}) VALUES (${placeholders}) RETURNING *`;
    const res = await p.query(sql, values);
    return res.rows[0];
  }

  const placeholders = values.map(() => '?').join(', ');
  const sql = `INSERT INTO ${table} (${colsSql}) VALUES (${placeholders})`;
  const [result] = await p.query(sql, values);
  const [rows] = await p.query(`SELECT * FROM ${table} WHERE id = ? LIMIT 1`, [result.insertId]);
  return rows[0];
}

async function ensureSchema() {
  if (schemaReady) return;
  if (schemaPromise) return schemaPromise;

  schemaPromise = (async () => {
    const p = getPool();
    if (detectDialect() === 'postgres') {
      await p.query(`
        CREATE TABLE IF NOT EXISTS farmers (
          id BIGSERIAL PRIMARY KEY,
          full_name VARCHAR(120) NOT NULL,
          email VARCHAR(150) NOT NULL UNIQUE,
          password_hash VARCHAR(255) NOT NULL,
          farm_location VARCHAR(150),
          preferred_language VARCHAR(10) DEFAULT 'en',
          created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
        );
      `);
      await p.query(`
        CREATE TABLE IF NOT EXISTS crop_scans (
          id BIGSERIAL PRIMARY KEY,
          farmer_id BIGINT NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
          image_url TEXT NOT NULL,
          language_code VARCHAR(10) DEFAULT 'en',
          crop_name VARCHAR(150) NOT NULL,
          growth_stage VARCHAR(150) NOT NULL,
          harvest_status VARCHAR(32) NOT NULL CHECK (harvest_status IN ('READY_TO_HARVEST', 'ALMOST_READY', 'NOT_READY', 'OVERRIPE')),
          readiness_score INTEGER NOT NULL,
          estimated_days_to_harvest VARCHAR(150) NOT NULL,
          optimal_selling_window VARCHAR(255) NOT NULL,
          ideal_temp_range VARCHAR(100) NOT NULL,
          ideal_humidity_range VARCHAR(100) NOT NULL,
          ideal_weather_condition VARCHAR(255) NOT NULL,
          harvest_time_of_day VARCHAR(150) NOT NULL,
          weather_advice TEXT NOT NULL,
          selling_and_storage_tips TEXT NOT NULL,
          live_weather_location VARCHAR(150),
          live_temp_celsius DOUBLE PRECISION,
          live_humidity_percent INTEGER,
          live_weather_summary VARCHAR(150),
          weather_match_status VARCHAR(32) DEFAULT 'OPTIMAL_NOW' CHECK (weather_match_status IN ('OPTIMAL_NOW', 'CAUTION_MONITOR', 'DELAY_HARVEST')),
          weather_match_reason TEXT,
          confidence_score INTEGER NOT NULL,
          scanned_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
        );
      `);
    } else {
      await p.query(`
        CREATE TABLE IF NOT EXISTS farmers (
          id BIGINT AUTO_INCREMENT PRIMARY KEY,
          full_name VARCHAR(120) NOT NULL,
          email VARCHAR(150) NOT NULL UNIQUE,
          password_hash VARCHAR(255) NOT NULL,
          farm_location VARCHAR(150),
          preferred_language VARCHAR(10) DEFAULT 'en',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
      `);
      await p.query(`
        CREATE TABLE IF NOT EXISTS crop_scans (
          id BIGINT AUTO_INCREMENT PRIMARY KEY,
          farmer_id BIGINT NOT NULL,
          image_url MEDIUMTEXT NOT NULL,
          language_code VARCHAR(10) DEFAULT 'en',
          crop_name VARCHAR(150) NOT NULL,
          growth_stage VARCHAR(150) NOT NULL,
          harvest_status ENUM('READY_TO_HARVEST', 'ALMOST_READY', 'NOT_READY', 'OVERRIPE') NOT NULL,
          readiness_score INT NOT NULL,
          estimated_days_to_harvest VARCHAR(150) NOT NULL,
          optimal_selling_window VARCHAR(255) NOT NULL,
          ideal_temp_range VARCHAR(100) NOT NULL,
          ideal_humidity_range VARCHAR(100) NOT NULL,
          ideal_weather_condition VARCHAR(255) NOT NULL,
          harvest_time_of_day VARCHAR(150) NOT NULL,
          weather_advice TEXT NOT NULL,
          selling_and_storage_tips TEXT NOT NULL,
          live_weather_location VARCHAR(150),
          live_temp_celsius DOUBLE,
          live_humidity_percent INT,
          live_weather_summary VARCHAR(150),
          weather_match_status ENUM('OPTIMAL_NOW', 'CAUTION_MONITOR', 'DELAY_HARVEST') DEFAULT 'OPTIMAL_NOW',
          weather_match_reason TEXT,
          confidence_score INT NOT NULL,
          scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT fk_crop_scans_farmer FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
      `);
    }
    schemaReady = true;
  })().catch((err) => {
    schemaPromise = null;
    throw err;
  });

  return schemaPromise;
}

async function ping() {
  const rows = await query('SELECT 1 AS ok');
  return {
    connected: Number(rows?.[0]?.ok) === 1,
    dialect: detectDialect(),
  };
}

module.exports = {
  detectDialect,
  getPool,
  query,
  insertAndReturn,
  ensureSchema,
  ping,
};

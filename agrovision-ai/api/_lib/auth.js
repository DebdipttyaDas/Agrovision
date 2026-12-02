const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getPool, ensureSchema } = require('./db');

const JWT_SECRET = process.env.JWT_SECRET || 'AgroVisionSuperSecretKeyForJwtSigning2026MustBeLongEnough!';
const SUPPORTED_LANGUAGES = new Set(['en', 'hi', 'bn', 'mr', 'ta', 'te', 'pa']);

function signToken(email) {
  return jwt.sign({ sub: email }, JWT_SECRET, { expiresIn: '24h' });
}

function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

async function comparePassword(password, hash) {
  // Spring Security BCrypt uses $2a$ or $2b$; bcryptjs supports both
  return bcrypt.compare(password, hash);
}

function formatFarmer(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    farmLocation: row.farm_location,
    preferredLanguage: row.preferred_language || 'en',
    createdAt: row.created_at,
  };
}

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function sendJson(res, status, data) {
  setCors(res);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

async function parseJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (e) {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

async function requireFarmer(req, res) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    sendJson(res, 401, { error: 'Unauthorized' });
    return null;
  }
  const token = authHeader.slice(7).trim();
  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    sendJson(res, 401, { error: 'Invalid or expired token' });
    return null;
  }

  await ensureSchema();
  const pool = getPool();
  const [rows] = await pool.query('SELECT * FROM farmers WHERE email = ? LIMIT 1', [
    String(payload.sub || '').toLowerCase(),
  ]);
  if (!rows.length) {
    sendJson(res, 401, { error: 'Unauthorized' });
    return null;
  }
  return rows[0];
}

module.exports = {
  SUPPORTED_LANGUAGES,
  signToken,
  hashPassword,
  comparePassword,
  formatFarmer,
  setCors,
  sendJson,
  parseJsonBody,
  requireFarmer,
};

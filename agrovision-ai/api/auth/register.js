const { getPool, ensureSchema } = require('../_lib/db');
const {
  SUPPORTED_LANGUAGES,
  signToken,
  hashPassword,
  formatFarmer,
  sendJson,
  setCors,
  parseJsonBody,
} = require('../_lib/auth');

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    setCors(res);
    res.statusCode = 204;
    return res.end();
  }
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const body = await parseJsonBody(req);
    const fullName = String(body.fullName || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const farmLocation = String(body.farmLocation || '').trim() || 'Nagpur, India';
    const rawLang = String(body.preferredLanguage || 'en').trim().toLowerCase();
    const preferredLanguage = SUPPORTED_LANGUAGES.has(rawLang) ? rawLang : 'en';

    if (!fullName) return sendJson(res, 400, { error: 'Full name is required' });
    if (!email) return sendJson(res, 400, { error: 'Email is required' });
    if (password.length < 6) return sendJson(res, 400, { error: 'Password must be at least 6 characters' });

    await ensureSchema();
    const pool = getPool();

    const [existing] = await pool.query('SELECT id FROM farmers WHERE email = ? LIMIT 1', [email]);
    if (existing.length) {
      return sendJson(res, 409, { error: 'An account with this email already exists' });
    }

    const passwordHash = await hashPassword(password);
    const [result] = await pool.query(
      'INSERT INTO farmers (full_name, email, password_hash, farm_location, preferred_language) VALUES (?, ?, ?, ?, ?)',
      [fullName, email, passwordHash, farmLocation, preferredLanguage]
    );

    const [rows] = await pool.query('SELECT * FROM farmers WHERE id = ? LIMIT 1', [result.insertId]);
    const farmer = formatFarmer(rows[0]);
    const token = signToken(email);

    return sendJson(res, 201, { token, farmer });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Registration failed' });
  }
};

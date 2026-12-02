const { getPool, ensureSchema } = require('../_lib/db');
const {
  signToken,
  comparePassword,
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
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return sendJson(res, 400, { error: 'Email and password are required' });
    }

    await ensureSchema();
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM farmers WHERE email = ? LIMIT 1', [email]);
    if (!rows.length) {
      return sendJson(res, 401, { error: 'Invalid email or password' });
    }

    const user = rows[0];
    const ok = await comparePassword(password, user.password_hash);
    if (!ok) {
      return sendJson(res, 401, { error: 'Invalid email or password' });
    }

    const token = signToken(email);
    return sendJson(res, 200, { token, farmer: formatFarmer(user) });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Login failed' });
  }
};

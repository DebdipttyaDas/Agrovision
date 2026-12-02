const { getPool } = require('../_lib/db');
const {
  SUPPORTED_LANGUAGES,
  formatFarmer,
  requireFarmer,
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
  if (req.method !== 'PATCH') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const farmer = await requireFarmer(req, res);
    if (!farmer) return;

    const body = await parseJsonBody(req);
    const lang = String(body.language || '').trim().toLowerCase();
    if (!SUPPORTED_LANGUAGES.has(lang)) {
      return sendJson(res, 400, { error: 'Unsupported language code' });
    }

    const pool = getPool();
    await pool.query('UPDATE farmers SET preferred_language = ? WHERE id = ?', [lang, farmer.id]);
    const [rows] = await pool.query('SELECT * FROM farmers WHERE id = ? LIMIT 1', [farmer.id]);
    return sendJson(res, 200, formatFarmer(rows[0]));
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Failed to update language' });
  }
};

const { getPool, ensureSchema } = require('./_lib/db');
const { sendJson, setCors } = require('./_lib/auth');

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    setCors(res);
    res.statusCode = 204;
    return res.end();
  }
  try {
    await ensureSchema();
    const pool = getPool();
    const [rows] = await pool.query('SELECT 1 AS ok');
    return sendJson(res, 200, {
      status: 'ok',
      backend: 'vercel-serverless',
      database: rows?.[0]?.ok === 1 ? 'connected' : 'unknown',
    });
  } catch (err) {
    return sendJson(res, 500, {
      status: 'error',
      backend: 'vercel-serverless',
      error: err.message,
    });
  }
};

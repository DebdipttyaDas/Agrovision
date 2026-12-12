const { ensureSchema, ping } = require('./_lib/db');
const { sendJson, setCors } = require('./_lib/auth');

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    setCors(res);
    res.statusCode = 204;
    return res.end();
  }
  try {
    await ensureSchema();
    const { connected, dialect } = await ping();
    return sendJson(res, 200, {
      status: 'ok',
      backend: 'node-api',
      dialect,
      database: connected ? 'connected' : 'unknown',
    });
  } catch (err) {
    return sendJson(res, 500, {
      status: 'error',
      backend: 'node-api',
      error: err.message,
    });
  }
};

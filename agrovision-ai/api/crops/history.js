const { getPool } = require('../_lib/db');
const { requireFarmer, sendJson, setCors } = require('../_lib/auth');
const { toScanResponse } = require('../_lib/scanMapper');

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    setCors(res);
    res.statusCode = 204;
    return res.end();
  }
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const farmer = await requireFarmer(req, res);
    if (!farmer) return;

    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT * FROM crop_scans WHERE farmer_id = ? ORDER BY scanned_at DESC, id DESC',
      [farmer.id]
    );
    return sendJson(res, 200, rows.map((r) => toScanResponse(r)));
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Failed to fetch history' });
  }
};

const { getPool } = require('../_lib/db');
const { requireFarmer, sendJson, setCors } = require('../_lib/auth');
const { toScanResponse } = require('../_lib/scanMapper');

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    setCors(res);
    res.statusCode = 204;
    return res.end();
  }

  try {
    const farmer = await requireFarmer(req, res);
    if (!farmer) return;

    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const idParam = req.query?.id || url.pathname.split('/').pop();
    const scanId = Number(idParam);
    if (!Number.isInteger(scanId) || scanId <= 0) {
      return sendJson(res, 400, { error: 'Invalid scan ID' });
    }

    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM crop_scans WHERE id = ? LIMIT 1', [scanId]);
    if (!rows.length) {
      return sendJson(res, 404, { error: 'Crop scan not found' });
    }
    const scan = rows[0];
    if (scan.farmer_id !== farmer.id) {
      return sendJson(res, 403, { error: 'You do not have access to this scan' });
    }

    if (req.method === 'GET') {
      return sendJson(res, 200, toScanResponse(scan));
    }

    if (req.method === 'DELETE') {
      await pool.query('DELETE FROM crop_scans WHERE id = ? AND farmer_id = ?', [scanId, farmer.id]);
      setCors(res);
      res.statusCode = 204;
      return res.end();
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Operation failed' });
  }
};

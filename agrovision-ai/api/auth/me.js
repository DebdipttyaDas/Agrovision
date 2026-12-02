const { formatFarmer, requireFarmer, sendJson, setCors } = require('../_lib/auth');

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
    return sendJson(res, 200, formatFarmer(farmer));
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Failed to load profile' });
  }
};

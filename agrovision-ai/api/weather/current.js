const { requireFarmer, sendJson, setCors } = require('../_lib/auth');
const { fetchWeather } = require('../_lib/weather');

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

    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const location = url.searchParams.get('location') || (url.searchParams.get('lat') ? null : farmer.farm_location);
    const lat = url.searchParams.get('lat');
    const lon = url.searchParams.get('lon');

    const weather = await fetchWeather({ location, lat, lon });
    return sendJson(res, 200, weather);
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Failed to fetch weather' });
  }
};

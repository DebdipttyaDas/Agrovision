const Busboy = require('busboy');
const { getPool } = require('../_lib/db');
const { requireFarmer, sendJson, setCors } = require('../_lib/auth');
const { fetchWeather } = require('../_lib/weather');
const { analyzeCrop, InvalidCropImageError } = require('../_lib/analyzer');
const { toScanResponse } = require('../_lib/scanMapper');

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

function parseMultipart(req) {
  return new Promise((resolve, reject) => {
    const bb = Busboy({ headers: req.headers, limits: { fileSize: 10 * 1024 * 1024 } });
    const fields = {};
    let fileInfo = null;
    const chunks = [];
    let fileLimitHit = false;

    bb.on('file', (name, stream, info) => {
      if (name !== 'image') {
        stream.resume();
        return;
      }
      fileInfo = info;
      stream.on('limit', () => {
        fileLimitHit = true;
      });
      stream.on('data', (d) => chunks.push(d));
    });

    bb.on('field', (name, val) => {
      fields[name] = val;
    });

    bb.on('error', reject);
    bb.on('finish', () => {
      if (fileLimitHit) {
        return reject(new Error('File size exceeds 10MB limit'));
      }
      resolve({
        fields,
        file: fileInfo ? { ...fileInfo, buffer: Buffer.concat(chunks) } : null,
      });
    });

    req.pipe(bb);
  });
}

async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    setCors(res);
    res.statusCode = 204;
    return res.end();
  }
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const farmer = await requireFarmer(req, res);
    if (!farmer) return;

    const { fields, file } = await parseMultipart(req);
    if (!file || !file.buffer?.length) {
      return sendJson(res, 400, { error: 'Image file is required' });
    }
    if (file.mimeType && !ALLOWED_TYPES.has(file.mimeType.toLowerCase())) {
      return sendJson(res, 400, { error: 'Unsupported image format. Please upload JPEG, PNG, or WEBP.' });
    }

    const effectiveLanguage = fields.language || farmer.preferred_language || 'en';
    const effectiveLocation = fields.location || (fields.lat ? null : farmer.farm_location);
    const weather = await fetchWeather({
      location: effectiveLocation,
      lat: fields.lat,
      lon: fields.lon,
    });

    const analysis = await analyzeCrop({
      buffer: file.buffer,
      mimeType: file.mimeType,
      filename: file.filename,
      cropHint: fields.cropHint,
      detectedLabels: fields.detectedLabels,
      language: effectiveLanguage,
      weather,
    });

    const imageUrl =
      file.buffer.length <= 1500000
        ? `data:${file.mimeType || 'image/jpeg'};base64,${file.buffer.toString('base64')}`
        : '';

    const pool = getPool();
    const [result] = await pool.query(
      `INSERT INTO crop_scans (
        farmer_id, image_url, language_code, crop_name, growth_stage, harvest_status,
        readiness_score, estimated_days_to_harvest, optimal_selling_window, ideal_temp_range,
        ideal_humidity_range, ideal_weather_condition, harvest_time_of_day, weather_advice,
        selling_and_storage_tips, live_weather_location, live_temp_celsius, live_humidity_percent,
        live_weather_summary, weather_match_status, weather_match_reason, confidence_score
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        farmer.id,
        imageUrl,
        effectiveLanguage,
        analysis.cropName,
        analysis.growthStage,
        analysis.harvestStatus,
        analysis.readinessScore,
        analysis.estimatedDaysToHarvest,
        analysis.optimalSellingWindow,
        analysis.idealTempRange,
        analysis.idealHumidityRange,
        analysis.idealWeatherCondition,
        analysis.harvestTimeOfDay,
        analysis.weatherAdvice,
        analysis.sellingAndStorageTips,
        weather.location,
        weather.tempCelsius,
        weather.humidityPercent,
        weather.weatherSummary,
        analysis.weatherMatchStatus,
        analysis.weatherMatchReason,
        analysis.confidenceScore,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM crop_scans WHERE id = ? LIMIT 1', [result.insertId]);
    return sendJson(res, 201, toScanResponse(rows[0], weather));
  } catch (err) {
    if (err instanceof InvalidCropImageError || err.statusCode === 422) {
      return sendJson(res, 422, { error: err.message });
    }
    return sendJson(res, 500, { error: err.message || 'Crop analysis failed' });
  }
}

handler.config = {
  api: {
    bodyParser: false,
  },
};

module.exports = handler;

const fs = require('fs');
const path = require('path');
const express = require('express');

// Load local .env file if present without requiring an extra dependency
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(__dirname, '.env'));

const { ensureSchema } = require('./api/_lib/db');
const healthHandler = require('./api/health');
const registerHandler = require('./api/auth/register');
const loginHandler = require('./api/auth/login');
const meHandler = require('./api/auth/me');
const languageHandler = require('./api/auth/language');
const weatherHandler = require('./api/weather/current');
const analyzeHandler = require('./api/crops/analyze');
const historyHandler = require('./api/crops/history');
const cropByIdHandler = require('./api/crops/[id]');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// API Routes (matches Vercel /api/* endpoints on the same origin)
app.all('/api/health', healthHandler);
app.all('/api/auth/register', registerHandler);
app.all('/api/auth/login', loginHandler);
app.all('/api/auth/me', meHandler);
app.all('/api/auth/language', languageHandler);
app.all('/api/weather/current', weatherHandler);
app.all('/api/crops/analyze', analyzeHandler);
app.all('/api/crops/history', historyHandler);
app.all('/api/crops/:id', (req, res) => {
  req.query = { ...req.query, id: req.params.id };
  return cropByIdHandler(req, res);
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

// Serve built Vite React frontend
const distDir = path.join(__dirname, 'frontend', 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');

app.use(
  express.static(distDir, {
    maxAge: '1d',
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('index.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  })
);

app.get('*', (req, res) => {
  if (!fs.existsSync(indexHtmlPath)) {
    return res
      .status(503)
      .send('Frontend build not found. Run "npm run build" before starting the server.');
  }
  return res.sendFile(indexHtmlPath);
});

const PORT = Number(process.env.PORT || 8080);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`AgroVision AI server listening on http://0.0.0.0:${PORT}`);
  ensureSchema()
    .then(() => console.log('Database schema verified'))
    .catch((err) => console.warn('Database initialization deferred:', err.message));
});

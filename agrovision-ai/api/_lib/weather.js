function capitalize(s) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function mapOpenWeatherTag(id, windKmh) {
  if (id >= 200 && id < 300) return 'STORM';
  if (id >= 300 && id < 600) return 'RAIN';
  if (windKmh >= 30) return 'WINDY';
  if (id === 801 || id === 802) return 'PARTLY_CLOUDY';
  if (id >= 803) return 'CLOUDY';
  return 'CLEAR';
}

function mapWmoTag(wmo, windKmh, rainMm) {
  if (wmo >= 95) return 'STORM';
  if ((wmo >= 51 && wmo <= 86) || rainMm > 0.2) return 'RAIN';
  if (windKmh >= 30) return 'WINDY';
  if (wmo === 1 || wmo === 2) return 'PARTLY_CLOUDY';
  if (wmo === 3 || wmo === 45 || wmo === 48) return 'CLOUDY';
  return 'CLEAR';
}

function mapWmoSummary(wmo) {
  if (wmo === 0) return 'Clear Sky';
  if (wmo === 1 || wmo === 2) return 'Partly Cloudy';
  if (wmo === 3) return 'Overcast';
  if (wmo === 45 || wmo === 48) return 'Foggy';
  if (wmo >= 51 && wmo <= 57) return 'Light Drizzle';
  if (wmo >= 61 && wmo <= 67) return 'Rainy';
  if (wmo >= 80 && wmo <= 82) return 'Rain Showers';
  if (wmo >= 95) return 'Thunderstorm';
  return 'Fair Weather';
}

async function fetchFromOpenWeather(apiKey, location, lat, lon) {
  try {
    const url =
      lat != null && lon != null
        ? `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${encodeURIComponent(apiKey)}`
        : `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(location || 'Nagpur')}&units=metric&appid=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    const root = await res.json();
    if (!root?.main) return null;

    const windKmh = (root.wind?.speed ?? 2.5) * 3.6;
    const weatherId = root.weather?.[0]?.id ?? 800;
    const desc = root.weather?.[0]?.description ?? 'Clear';
    return {
      location: root.name || location || 'Farm Location',
      tempCelsius: Math.round((root.main.temp ?? 26) * 10) / 10,
      humidityPercent: Math.round(root.main.humidity ?? 60),
      windSpeedKmh: Math.round(windKmh * 10) / 10,
      rainMm: root.rain?.['1h'] ?? 0,
      weatherSummary: capitalize(desc),
      conditionTag: mapOpenWeatherTag(weatherId, windKmh),
    };
  } catch {
    return null;
  }
}

async function fetchFromOpenMeteo(location, lat, lon) {
  try {
    let targetLat = lat;
    let targetLon = lon;
    let resolvedName = location;

    if (targetLat == null || targetLon == null) {
      const query = location || 'Nagpur';
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&format=json&name=${encodeURIComponent(query)}`;
      const geoRes = await fetch(geoUrl, { signal: AbortSignal.timeout(5000) });
      const geo = geoRes.ok ? await geoRes.json() : null;
      if (geo?.results?.length) {
        const first = geo.results[0];
        targetLat = first.latitude;
        targetLon = first.longitude;
        resolvedName = first.admin1 ? `${first.name}, ${first.admin1}` : first.name;
      } else {
        targetLat = 21.1458;
        targetLon = 79.0882;
        resolvedName = location || 'Nagpur, India';
      }
    } else if (!resolvedName) {
      resolvedName = `GPS (${Number(targetLat).toFixed(2)}, ${Number(targetLon).toFixed(2)})`;
    }

    const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${targetLat}&longitude=${targetLon}&current=temperature_2m,relative_humidity_2m,rain,wind_speed_10m,weather_code`;
    const forecastRes = await fetch(forecastUrl, { signal: AbortSignal.timeout(6000) });
    if (!forecastRes.ok) return null;
    const data = await forecastRes.json();
    const cur = data?.current;
    if (!cur) return null;

    const windKmh = cur.wind_speed_10m ?? 8;
    const rainMm = cur.rain ?? 0;
    const wmo = cur.weather_code ?? 0;

    return {
      location: resolvedName,
      tempCelsius: Math.round((cur.temperature_2m ?? 26) * 10) / 10,
      humidityPercent: Math.round(cur.relative_humidity_2m ?? 60),
      windSpeedKmh: Math.round(windKmh * 10) / 10,
      rainMm,
      weatherSummary: mapWmoSummary(wmo),
      conditionTag: mapWmoTag(wmo, windKmh, rainMm),
    };
  } catch {
    return null;
  }
}

async function fetchWeather({ location, lat, lon } = {}) {
  const cleanLoc = location && String(location).trim() ? String(location).trim() : null;
  const parsedLat = lat != null && lat !== '' ? Number(lat) : null;
  const parsedLon = lon != null && lon !== '' ? Number(lon) : null;

  const owmKey = (process.env.OPENWEATHER_API_KEY || '').trim();
  if (owmKey) {
    const owm = await fetchFromOpenWeather(owmKey, cleanLoc, parsedLat, parsedLon);
    if (owm) return owm;
  }

  const meteo = await fetchFromOpenMeteo(cleanLoc, parsedLat, parsedLon);
  if (meteo) return meteo;

  return {
    location: cleanLoc || 'Farm Region',
    tempCelsius: 27.0,
    humidityPercent: 58,
    windSpeedKmh: 9.5,
    rainMm: 0.0,
    weatherSummary: 'Clear Sky',
    conditionTag: 'CLEAR',
  };
}

module.exports = { fetchWeather };

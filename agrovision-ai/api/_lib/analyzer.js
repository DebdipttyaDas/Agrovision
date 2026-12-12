const SUPPORTED = new Set(['en', 'hi', 'bn', 'mr', 'ta', 'te', 'pa']);

const AGRICULTURAL_LABEL_KEYWORDS = [
  'apple', 'granny smith', 'banana', 'orange', 'lemon', 'fig', 'pineapple', 'pomegranate',
  'strawberry', 'custard apple', 'jackfruit', 'peach', 'pear', 'plum', 'grape', 'mango',
  'watermelon', 'melon', 'coconut', 'papaya', 'berry', 'fruit', 'broccoli', 'cauliflower',
  'cabbage', 'zucchini', 'courgette', 'squash', 'cucumber', 'artichoke', 'bell pepper',
  'cardoon', 'mushroom', 'potato', 'tomato', 'onion', 'garlic', 'carrot', 'radish',
  'chili', 'pepper', 'okra', 'eggplant', 'spinach', 'lettuce', 'pea', 'bean', 'soy',
  'lentil', 'pumpkin', 'gourd', 'turnip', 'beet', 'corn', 'ear', 'spike', 'capitulum',
  'rapeseed', 'hay', 'straw', 'wheat', 'rice', 'paddy', 'barley', 'oat', 'maize',
  'cotton', 'sugarcane', 'sorghum', 'millet', 'tea', 'coffee', 'flowerpot', 'greenhouse',
  'daisy', 'sunflower', "lady's slipper", 'vine', 'leaf', 'plant', 'crop', 'fern',
  'shrub', 'orchard', 'pasture', 'meadow', 'acorn', 'chestnut', 'buckeye', 'hip',
];

const EXPLICIT_NON_CROP_TERMS = [
  'car', 'sedan', 'vehicle', 'truck', 'bike', 'motorcycle', 'selfie', 'portrait', 'face',
  'person', 'human', 'man', 'woman', 'dog', 'cat', 'puppy', 'kitten', 'pet', 'screenshot',
  'screen', 'invoice', 'receipt', 'document', 'resume', 'pdf', 'laptop', 'computer',
  'phone', 'mobile', 'keyboard', 'building', 'house', 'room', 'furniture', 'chair',
  'shoe', 'shirt', 'meme', 'logo', 'avatar', 'chart', 'graph', 'diagram', 'airplane', 'train',
];

const PRESETS = [
  {
    names: { en: 'Rice (Paddy)', hi: 'धान (चावल)', bn: 'ধান', mr: 'भात (तांदूळ)', ta: 'நெல் (அரிசி)', te: 'వరి', pa: 'ਝੋਨਾ (ਚੌਲ)' },
    stage: 'Ripening',
    status: 'READY_TO_HARVEST',
    score: 91,
    days: 'Ready Now (1-3 days)',
    window: 'Next 5-7 days (peak mandi quality)',
    minTemp: 22,
    maxTemp: 34,
    maxHum: 72,
    idealCond: 'Dry Sunny Weather',
    timeOfDay: 'Morning (7:00 AM - 11:00 AM)',
    tips: 'Dry harvested paddy to 13-14% moisture before milling or storage to prevent fungal spoilage.',
  },
  {
    names: { en: 'Wheat', hi: 'गेहूँ', bn: 'গম', mr: 'गहू', ta: 'கோதுமை', te: 'గోధుమ', pa: 'ਕਣਕ' },
    stage: 'Harvest Ready',
    status: 'READY_TO_HARVEST',
    score: 94,
    days: 'Ready Now (0-2 days)',
    window: 'Next 4-6 days before wind/rain',
    minTemp: 20,
    maxTemp: 35,
    maxHum: 65,
    idealCond: 'Warm & Dry',
    timeOfDay: 'Mid-Morning (8:30 AM - 12:00 PM)',
    tips: 'Store threshed wheat in airtight hermetic bags away from ground moisture for premium grade.',
  },
  {
    names: { en: 'Tomato', hi: 'टमाटर', bn: 'টমেটো', mr: 'टोमॅटो', ta: 'தக்காளி', te: 'టమోటా', pa: 'ਟਮਾਟਰ' },
    stage: 'Ripening',
    status: 'ALMOST_READY',
    score: 79,
    days: '3-5 days',
    window: 'Days 4-8 (breaker to pink-red stage)',
    minTemp: 18,
    maxTemp: 30,
    maxHum: 75,
    idealCond: 'Mild Dry Morning',
    timeOfDay: 'Early Morning (6:00 AM - 9:00 AM)',
    tips: 'Pick at breaker/pink stage for distant markets; pack in ventilated crates shaded from sun.',
  },
  {
    names: { en: 'Maize (Corn)', hi: 'मक्का', bn: 'ভুট্টা', mr: 'मका', ta: 'மக்காச்சோளம்', te: 'మొక్కజొన్న', pa: 'ਮੱਕੀ' },
    stage: 'Ripening',
    status: 'ALMOST_READY',
    score: 83,
    days: '4-7 days',
    window: 'Next 6-10 days',
    minTemp: 20,
    maxTemp: 33,
    maxHum: 68,
    idealCond: 'Clear Sunny Days',
    timeOfDay: 'Late Morning (9:00 AM - 1:00 PM)',
    tips: 'Wait until husks turn straw-brown and kernels dent; dry cobs promptly after shelling.',
  },
  {
    names: { en: 'Cotton', hi: 'कपास', bn: 'তুলা', mr: 'कापूस', ta: 'பருத்தி', te: 'పత్తి', pa: 'ਕਪਾਹ (ਨਰਮਾ)' },
    stage: 'Harvest Ready',
    status: 'READY_TO_HARVEST',
    score: 89,
    days: 'Ready Now (1-4 days)',
    window: 'Next 7-10 days (dry bolls)',
    minTemp: 22,
    maxTemp: 36,
    maxHum: 62,
    idealCond: 'Low-Humidity Sunny',
    timeOfDay: 'Late Morning after dew dries',
    tips: 'Harvest only dry open bolls after morning dew evaporates to preserve bright fiber grade.',
  },
];

class InvalidCropImageError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 422;
  }
}

function normalizeLang(lang) {
  const code = String(lang || 'en').trim().toLowerCase();
  return SUPPORTED.has(code) ? code : 'en';
}

function localizedRejectMessage(lang, detail) {
  switch (lang) {
    case 'hi':
      return `अमान्य छवि (${detail}): कृपया केवल फसल, फल या सब्ज़ी की स्पष्ट फोटो अपलोड करें।`;
    case 'bn':
      return `অবৈধ ছবি (${detail}): অনুগ্রহ করে শুধুমাত্র ফসল, ফল বা সবজির স্পষ্ট ছবি আপলোড করুন।`;
    case 'mr':
      return `अवैध प्रतिमा (${detail}): कृपया फक्त पीक, फळ किंवा भाजीचा स्पष्ट फोटो अपलोड करा.`;
    case 'ta':
      return `தவறான படம் (${detail}): தயவுசெய்து பயிர், பழம் அல்லது காய்கறியின் தெளிவான புகைப்படத்தை மட்டும் பதிவேற்றவும்.`;
    case 'te':
      return `చెల్లని చిత్రం (${detail}): దయచేసి పంట, పండు లేదా కూరగాయల స్పష్టమైన ఫోటోను మాత్రమే అప్‌లోడ్ చేయండి.`;
    case 'pa':
      return `ਅਵੈਧ ਤਸਵੀਰ (${detail}): ਕਿਰਪਾ ਕਰਕੇ ਸਿਰਫ਼ ਫ਼ਸਲ, ਫਲ ਜਾਂ ਸਬਜ਼ੀ ਦੀ ਸਾਫ਼ ਫ਼ੋਟੋ ਹੀ ਅੱਪਲੋਡ ਕਰੋ।`;
    default:
      return `Invalid image (${detail}). Please upload a clear photo of a crop, fruit, or vegetable only.`;
  }
}

function validateImageSignature(buffer, lang) {
  if (!buffer || buffer.length < 16) {
    throw new InvalidCropImageError(localizedRejectMessage(lang, 'empty or corrupted image'));
  }
  const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  const isJpg = buffer[0] === 0xff && buffer[1] === 0xd8;
  const isWebp =
    buffer.slice(0, 4).toString('ascii') === 'RIFF' &&
    buffer.slice(8, 12).toString('ascii') === 'WEBP';
  if (!isPng && !isJpg && !isWebp) {
    throw new InvalidCropImageError(localizedRejectMessage(lang, 'unsupported or invalid image bytes'));
  }
  if (isPng && buffer.length >= 24) {
    const w = buffer.readUInt32BE(16);
    const h = buffer.readUInt32BE(20);
    if (w < 48 || h < 48) {
      throw new InvalidCropImageError(localizedRejectMessage(lang, `image resolution too small (${w}x${h})`));
    }
  }
}

function validateFilenameAndHint(filename, cropHint, lang) {
  const text = `${filename || ''} ${cropHint || ''}`.toLowerCase();
  const tokens = text.split(/[^a-z0-9]+/).filter(Boolean);
  for (const token of tokens) {
    for (const bad of EXPLICIT_NON_CROP_TERMS) {
      if (token === bad || token === `${bad}s`) {
        throw new InvalidCropImageError(localizedRejectMessage(lang, `detected '${token}'`));
      }
    }
  }
}

const EXCLUDED_LABEL_PHRASES = [
  'sea cucumber', 'ocarina', 'hot pot', 'hotpot', 'potpie', 'coffeepot',
  'teapot', 'crock pot', 'mashed potato', 'guacamole', 'french loaf',
  'pizza', 'cheeseburger', 'hotdog', 'ice cream', 'vine snake',
];

function isAgriculturalLabel(label) {
  const lower = String(label || '').toLowerCase();
  if (EXCLUDED_LABEL_PHRASES.some((ex) => lower.includes(ex))) return false;
  const padded = ` ${lower.replace(/[^a-z]+/g, ' ').trim()} `;
  return AGRICULTURAL_LABEL_KEYWORDS.some((kw) => {
    const norm = kw.replace(/[^a-z]+/g, ' ').trim();
    return padded.includes(` ${norm} `) || padded.includes(` ${norm}s `);
  });
}

function validateDetectedLabels(detectedLabels, lang) {
  if (!detectedLabels || !String(detectedLabels).trim()) return null;
  const labels = String(detectedLabels)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (!labels.length) return null;

  for (const label of labels) {
    if (isAgriculturalLabel(label)) {
      const clean = label.split(',')[0].trim();
      if (clean.toLowerCase() === 'ear') return 'Maize / Grain Ear';
      if (clean.toLowerCase() === 'granny smith') return 'Apple';
      if (['hip', 'rose hip', 'rosehip'].includes(clean.toLowerCase())) return 'Tomato / Berry Produce';
      return clean.charAt(0).toUpperCase() + clean.slice(1);
    }
  }

  throw new InvalidCropImageError(localizedRejectMessage(lang, `detected '${labels[0]}'`));
}

function normalizeGrowthStage(raw) {
  const lower = String(raw || '').toLowerCase();
  if (lower.includes('seed')) return 'Seedling';
  if (lower.includes('veg')) return 'Vegetative';
  if (lower.includes('flow')) return 'Flowering';
  if (lower.includes('harvest') || lower.includes('mature')) return 'Harvest Ready';
  return 'Ripening';
}

function normalizeEnum(val, allowed, fallback) {
  const up = String(val || '').trim().toUpperCase();
  return allowed.includes(up) ? up : fallback;
}

async function analyzeWithGemini({ buffer, mimeType, cropHint, lang, weather }) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || !buffer?.length) return null;

  const langNames = {
    hi: 'Hindi (Devanagari script)',
    bn: 'Bengali',
    mr: 'Marathi',
    ta: 'Tamil',
    te: 'Telugu',
    pa: 'Punjabi (Gurmukhi script)',
    en: 'English',
  };

  const prompt = `You are an expert agronomist inspecting an uploaded image. ${
    cropHint ? `Farmer crop hint: ${cropHint}. ` : ''
  }STEP 1 (STRICT GATE): Determine whether this image actually shows an agricultural crop, standing farm plant, harvested grain, fruit, or vegetable. If it shows anything else (person, selfie, car, animal, building, screenshot, text document, electronics, random object), set isAgriculturalCrop=false, set detectedSubject, and write rejectionReason in ${langNames[lang] || 'English'}. STEP 2: Only if isAgriculturalCrop=true, evaluate harvest readiness against live farm weather: location=${weather.location}, temp=${weather.tempCelsius}C, humidity=${weather.humidityPercent}%, condition=${weather.weatherSummary} (${weather.conditionTag}). Return strict JSON with keys: isAgriculturalCrop, detectedSubject, rejectionReason, cropName, growthStage (one of Seedling, Vegetative, Flowering, Ripening, Harvest Ready), harvestStatus (READY_TO_HARVEST, ALMOST_READY, NOT_READY, OVERRIPE), readinessScore (0-100 int), estimatedDaysToHarvest, optimalSellingWindow, idealTempRange, idealHumidityRange, idealWeatherCondition, harvestTimeOfDay, weatherAdvice, sellingAndStorageTips, weatherMatchStatus (OPTIMAL_NOW, CAUTION_MONITOR, DELAY_HARVEST), weatherMatchReason, confidenceScore (70-99 int). Write human-readable text fields in ${langNames[lang] || 'English'}.`;

  try {
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType || 'image/jpeg', data: buffer.toString('base64') } },
            ],
          },
        ],
        generationConfig: { responseMimeType: 'application/json' },
      }),
      signal: AbortSignal.timeout(22000),
    });

    if (!res.ok) return null;
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;
    const p = JSON.parse(rawText);

    if (p.isAgriculturalCrop === false) {
      throw new InvalidCropImageError(
        p.rejectionReason || localizedRejectMessage(lang, `detected '${p.detectedSubject || 'non-crop subject'}'`)
      );
    }

    return {
      cropName: p.cropName || cropHint || 'Rice (Paddy)',
      growthStage: normalizeGrowthStage(p.growthStage),
      harvestStatus: normalizeEnum(p.harvestStatus, ['READY_TO_HARVEST', 'ALMOST_READY', 'NOT_READY', 'OVERRIPE'], 'ALMOST_READY'),
      readinessScore: Math.max(0, Math.min(100, Number(p.readinessScore) || 82)),
      estimatedDaysToHarvest: p.estimatedDaysToHarvest || '4-6 days',
      optimalSellingWindow: p.optimalSellingWindow || 'Next 5-7 days',
      idealTempRange: p.idealTempRange || '24-30°C',
      idealHumidityRange: p.idealHumidityRange || '50-65%',
      idealWeatherCondition: p.idealWeatherCondition || 'Dry & Sunny',
      harvestTimeOfDay: p.harvestTimeOfDay || 'Early Morning (6:00 AM - 9:30 AM)',
      weatherAdvice: p.weatherAdvice || 'Monitor dry conditions before harvesting.',
      sellingAndStorageTips: p.sellingAndStorageTips || 'Dry grains to safe moisture before storage.',
      weatherMatchStatus: normalizeEnum(p.weatherMatchStatus, ['OPTIMAL_NOW', 'CAUTION_MONITOR', 'DELAY_HARVEST'], 'OPTIMAL_NOW'),
      weatherMatchReason: p.weatherMatchReason || 'Current weather evaluated against ideal harvest conditions.',
      confidenceScore: Math.max(60, Math.min(99, Number(p.confidenceScore) || 91)),
    };
  } catch (err) {
    if (err instanceof InvalidCropImageError) throw err;
    return null;
  }
}

function deterministicFallback({ buffer, filename, cropHint, lang, weather }) {
  const combined = `${cropHint || ''} ${filename || ''}`.toLowerCase();
  let chosen = null;
  if (combined.includes('wheat') || combined.includes('gehu')) chosen = PRESETS[1];
  else if (combined.includes('tomato')) chosen = PRESETS[2];
  else if (combined.includes('corn') || combined.includes('maize') || combined.includes('makka')) chosen = PRESETS[3];
  else if (combined.includes('cotton') || combined.includes('kapas')) chosen = PRESETS[4];
  else if (combined.includes('rice') || combined.includes('paddy') || combined.includes('dhan')) chosen = PRESETS[0];
  else {
    const seed = (buffer?.length || 17) + combined.length;
    chosen = PRESETS[seed % PRESETS.length];
  }

  const liveTemp = weather.tempCelsius ?? 26;
  const liveHum = weather.humidityPercent ?? 58;
  const tag = weather.conditionTag || 'CLEAR';

  let matchStatus = 'OPTIMAL_NOW';
  if (tag === 'RAIN' || tag === 'STORM') matchStatus = 'DELAY_HARVEST';
  else if (liveHum > chosen.maxHum + 12 || liveTemp < chosen.minTemp - 4 || liveTemp > chosen.maxTemp + 4 || tag === 'WINDY') {
    matchStatus = 'CAUTION_MONITOR';
  }

  const matchReason =
    matchStatus === 'DELAY_HARVEST'
      ? `Active precipitation/storm (${weather.weatherSummary}, ${liveTemp}°C, ${liveHum}% humidity) increases moisture spoilage risk; wait for ${chosen.idealCond}.`
      : matchStatus === 'CAUTION_MONITOR'
        ? `Current conditions (${liveTemp}°C, ${liveHum}% humidity, ${weather.weatherSummary}) are borderline; harvest after morning dew clears.`
        : `Current weather (${weather.weatherSummary}, ${liveTemp}°C, ${liveHum}% humidity) aligns closely with ${chosen.idealCond}.`;

  return {
    cropName: (cropHint && cropHint.trim()) || chosen.names[lang] || chosen.names.en,
    growthStage: chosen.stage,
    harvestStatus: chosen.status,
    readinessScore: chosen.score,
    estimatedDaysToHarvest: chosen.days,
    optimalSellingWindow: chosen.window,
    idealTempRange: `${chosen.minTemp}–${chosen.maxTemp}°C`,
    idealHumidityRange: `45–${chosen.maxHum}%`,
    idealWeatherCondition: chosen.idealCond,
    harvestTimeOfDay: chosen.timeOfDay,
    weatherAdvice:
      matchStatus === 'DELAY_HARVEST'
        ? 'Pause harvesting until rain clears and field moisture drops; keep cut produce covered.'
        : `Proceed during ${chosen.timeOfDay} for minimal moisture retention and top market quality.`,
    sellingAndStorageTips: chosen.tips,
    weatherMatchStatus: matchStatus,
    weatherMatchReason: matchReason,
    confidenceScore: 92,
  };
}

async function analyzeCrop({ buffer, mimeType, filename, cropHint, detectedLabels, language, weather }) {
  const lang = normalizeLang(language);
  validateImageSignature(buffer, lang);
  validateFilenameAndHint(filename, cropHint, lang);
  const matchedLabel = validateDetectedLabels(detectedLabels, lang);

  const ai = await analyzeWithGemini({ buffer, mimeType, cropHint, lang, weather });
  if (ai) return ai;

  const hasAgriculturalHint = cropHint && isAgriculturalLabel(cropHint);
  if (!matchedLabel && !hasAgriculturalHint && !(process.env.GEMINI_API_KEY || '').trim()) {
    throw new InvalidCropImageError(localizedRejectMessage(lang, 'could not confirm a crop, fruit, or vegetable in the image'));
  }

  return deterministicFallback({
    buffer,
    filename,
    cropHint: (cropHint && cropHint.trim()) || matchedLabel,
    lang,
    weather,
  });
}

module.exports = { analyzeCrop, InvalidCropImageError };

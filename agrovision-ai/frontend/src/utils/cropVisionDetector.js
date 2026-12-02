import * as tf from '@tensorflow/tfjs';
import * as mobilenet from '@tensorflow-models/mobilenet';

const LOCAL_MOBILENET_URL = '/models/mobilenet/model.json';

let modelPromise = null;

// Exact or safe-prefix ImageNet classes representing genuine crops, fruits,
// vegetables, grains, edible mushrooms, and agricultural plants.
const DIRECT_AGRI_CLASS_PATTERNS = [
  'granny smith',
  'strawberry',
  'orange',
  'lemon',
  'fig',
  'pineapple',
  'banana',
  'jackfruit',
  'custard apple',
  'pomegranate',
  'head cabbage',
  'broccoli',
  'cauliflower',
  'spaghetti squash',
  'acorn squash',
  'butternut squash',
  'artichoke',
  'bell pepper',
  'cardoon',
  'rapeseed',
  'corn',
  'hay',
  'ear, spike, capitulum',
  'mushroom',
  'agaric',
  'bolete',
  'coral fungus',
  'earthstar',
  'hen-of-the-woods',
  'stinkhorn',
  'gyromitra',
  'rose hip',
  'rosehip',
  'daisy',
  "yellow lady's slipper",
  'acorn',
  'buckeye',
  'horse chestnut',
];

// Classes that commonly fire on close-up crop leaves or seedling photos
// alongside strong botanical coloration.
const BOTANICAL_CONTEXT_PATTERNS = [
  'greenhouse',
  'flowerpot',
  'leaf beetle',
  'leafhopper',
  'cabbage butterfly',
];

const EXCLUDED_FALSE_MATCHES = [
  'sea cucumber',
  'ocarina',
  'hot pot',
  'hotpot',
  'potpie',
  'coffeepot',
  'teapot',
  'crock pot',
  'mashed potato',
  'guacamole',
  'french loaf',
  'pizza',
  'cheeseburger',
  'hotdog',
  'ice cream',
  'menu',
  'plate',
  'vine snake',
];

const NON_CROP_SUBJECT_PATTERNS = [
  'car', 'cab', 'minivan', 'jeep', 'limousine', 'truck', 'trailer', 'bus', 'motorcycle',
  'bicycle', 'scooter', 'airplane', 'airliner', 'warplane', 'boat', 'ship', 'train',
  'laptop', 'notebook', 'desktop computer', 'monitor', 'screen', 'television', 'keyboard',
  'mouse', 'cellular telephone', 'ipod', 'printer', 'joystick', 'remote control', 'camera',
  'web site', 'website', 'book jacket', 'comic book', 'crossword', 'envelope', 'newspaper',
  'retriever', 'terrier', 'spaniel', 'shepherd', 'poodle', 'husky', 'chihuahua', 'beagle',
  'tabby', 'persian cat', 'siamese cat', 'egyptian cat', 'tiger', 'lion', 'bear', 'elephant',
  'horse', 'cow', 'sheep', 'goat', 'bird', 'fish', 'shark', 'turtle', 'snake', 'frog',
  'suit', 'jersey', 'jean', 'shirt', 'dress', 'shoe', 'sneaker', 'sandal', 'hat', 'sunglass', 'sunglasses',
  'watch', 'sofa', 'chair', 'table', 'desk', 'bed', 'lamp', 'building', 'castle', 'church',
  'skyscraper', 'bridge', 'street sign', 'traffic light', 'bottle', 'cup', 'mug', 'wine',
  'espresso', 'pizza', 'burger', 'cheeseburger', 'hotdog', 'ice cream', 'groom', 'ballplayer',
  'racket', 'racquet', 'tennis', 'baseball', 'basketball', 'volleyball', 'soccer', 'football',
  'scoreboard', 'stadium', 'grandstand', 'lawn mower', 'park bench', 'person', 'man', 'woman', 'crowd',
];

const REJECTION_TEMPLATES = {
  en: (subject) =>
    subject
      ? `Invalid image detected (${subject}). Please upload a clear photo of a crop, fruit, vegetable, or plant leaf.`
      : 'This image does not appear to show a crop, fruit, or vegetable. Please upload a clear photo of a plant leaf, crop, fruit, or vegetable.',
  hi: (subject) =>
    subject
      ? `अमान्य छवि मिली (${subject})। कृपया केवल फसल, फल, सब्जी या पौधे की पत्ती की स्पष्ट फोटो अपलोड करें।`
      : 'यह छवि फसल, फल या सब्जी की नहीं लगती। कृपया केवल फसल, फल, सब्जी या पत्ती की स्पष्ट फोटो अपलोड करें।',
  bn: (subject) =>
    subject
      ? `অবৈধ ছবি শনাক্ত হয়েছে (${subject})। অনুগ্রহ করে শুধুমাত্র ফসল, ফল, সবজি বা গাছের পাতার স্পষ্ট ছবি আপলোড করুন।`
      : 'এই ছবিটি ফসল, ফল বা সবজির বলে মনে হচ্ছে না। অনুগ্রহ করে ফসল, ফল, সবজি বা পাতার স্পষ্ট ছবি আপলোড করুন।',
  mr: (subject) =>
    subject
      ? `अवैध प्रतिमा आढळली (${subject}). कृपया फक्त पीक, फळ, भाजी किंवा झाडाच्या पानाचा स्पष्ट फोटो अपलोड करा.`
      : 'ही प्रतिमा पीक, फळ किंवा भाजीची दिसत नाही. कृपया फक्त पीक, फळ, भाजी किंवा पानाचा स्पष्ट फोटो अपलोड करा.',
  ta: (subject) =>
    subject
      ? `தவறான படம் கண்டறியப்பட்டது (${subject}). பயிர், பழம், காய்கறி அல்லது தாவர இலையின் தெளிவான புகைப்படத்தை மட்டும் பதிவேற்றவும்.`
      : 'இந்தப் படம் பயிர், பழம் அல்லது காய்கறியாகத் தெரியவில்லை. பயிர், பழம், காய்கறி அல்லது இலையின் தெளிவான புகைப்படத்தைப் பதிவேற்றவும்.',
  te: (subject) =>
    subject
      ? `చెల్లని చిత్రం గుర్తించబడింది (${subject}). దయచేసి పంట, పండు, కూరగాయ లేదా మొక్క ఆకు యొక్క స్పష్టమైన ఫోటోను మాత్రమే అప్‌లోడ్ చేయండి.`
      : 'ఈ చిత్రం పంట, పండు లేదా కూరగాయలా కనిపించడం లేదు. దయచేసి పంట, పండు, కూరగాయ లేదా ఆకు యొక్క స్పష్టమైన ఫోటోను అప్‌లోడ్ చేయండి.',
  pa: (subject) =>
    subject
      ? `ਗਲਤ ਤਸਵੀਰ ਮਿਲੀ (${subject})। ਕਿਰਪਾ ਕਰਕੇ ਸਿਰਫ਼ ਫ਼ਸਲ, ਫਲ, ਸਬਜ਼ੀ ਜਾਂ ਪੌਦੇ ਦੇ ਪੱਤੇ ਦੀ ਸਾਫ਼ ਫੋਟੋ ਅੱਪਲੋਡ ਕਰੋ।`
      : 'ਇਹ ਤਸਵੀਰ ਫ਼ਸਲ, ਫਲ ਜਾਂ ਸਬਜ਼ੀ ਦੀ ਨਹੀਂ ਲੱਗਦੀ। ਕਿਰਪਾ ਕਰਕੇ ਫ਼ਸਲ, ਫਲ, ਸਬਜ਼ੀ ਜਾਂ ਪੱਤੇ ਦੀ ਸਾਫ਼ ਫੋਟੋ ਅੱਪਲੋਡ ਕਰੋ।',
};

function getLocalizedRejection(language, subject) {
  const code = (language || 'en').split('-')[0].toLowerCase();
  const fn = REJECTION_TEMPLATES[code] || REJECTION_TEMPLATES.en;
  return fn(subject);
}

function isExcludedClass(lowerClass) {
  return EXCLUDED_FALSE_MATCHES.some((ex) => lowerClass.includes(ex));
}

function isDirectAgriClass(className) {
  const lower = className.toLowerCase();
  if (isExcludedClass(lower)) return false;
  if (lower === 'cucumber, cuke' || lower.startsWith('cucumber,')) return true;
  return DIRECT_AGRI_CLASS_PATTERNS.some((pattern) => lower.includes(pattern));
}

function isBotanicalContextClass(className) {
  const lower = className.toLowerCase();
  if (isExcludedClass(lower)) return false;
  return BOTANICAL_CONTEXT_PATTERNS.some((pattern) => lower.includes(pattern));
}

function isNonCropSubjectClass(className) {
  const lower = className.toLowerCase();
  return NON_CROP_SUBJECT_PATTERNS.some((pattern) => {
    const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z])${escaped}([^a-z]|$)`, 'i').test(lower);
  });
}

function rgbToHsv(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return { h, s, v: max };
}

function analyzeCanvasPixels(imgElement) {
  const width = imgElement.naturalWidth || imgElement.width;
  const height = imgElement.naturalHeight || imgElement.height;
  if (!width || !height || width < 48 || height < 48) {
    return {
      tooSmall: true,
      isBlank: false,
      isDocumentOrUi: false,
      foliageRatio: 0,
      produceWarmRatio: 0,
      botanicalRatio: 0,
    };
  }

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(imgElement, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);

  const total = size * size;
  let foliageCount = 0;
  let produceWarmCount = 0;
  let brightNeutralCount = 0;
  let darkNeutralCount = 0;
  let sumV = 0;
  let sumV2 = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const { h, s, v } = rgbToHsv(r, g, b);
    sumV += v;
    sumV2 += v * v;

    if (s >= 0.16 && v >= 0.10 && h >= 58 && h <= 165) {
      foliageCount++;
    } else if (s >= 0.25 && v >= 0.18 && ((h >= 0 && h <= 57) || h >= 335)) {
      produceWarmCount++;
    }

    if (s <= 0.12 && v >= 0.85) {
      brightNeutralCount++;
    } else if (s <= 0.15 && v <= 0.18) {
      darkNeutralCount++;
    }
  }

  const meanV = sumV / total;
  const stdDevV = Math.sqrt(Math.max(0, sumV2 / total - meanV * meanV));
  const foliageRatio = foliageCount / total;
  const produceWarmRatio = produceWarmCount / total;
  const brightNeutralRatio = brightNeutralCount / total;
  const darkNeutralRatio = darkNeutralCount / total;
  const botanicalRatio = foliageRatio + produceWarmRatio;

  const isBlank = stdDevV < 0.045;
  const isDocumentOrUi =
    (brightNeutralRatio > 0.68 && botanicalRatio < 0.08) ||
    (darkNeutralRatio > 0.68 && botanicalRatio < 0.06);

  return {
    tooSmall: false,
    isBlank,
    isDocumentOrUi,
    foliageRatio,
    produceWarmRatio,
    botanicalRatio,
    stdDevV,
  };
}

export async function loadCropVisionModel() {
  if (!modelPromise) {
    modelPromise = (async () => {
      await tf.ready();
      return mobilenet.load({
        version: 2,
        alpha: 1.0,
        modelUrl: LOCAL_MOBILENET_URL,
        inputRange: [0, 1],
      });
    })().catch((err) => {
      modelPromise = null;
      throw err;
    });
  }
  return modelPromise;
}

/**
 * Classifies a loaded HTMLImageElement locally using MobileNet v2 + pixel analysis
 * and determines whether the image depicts a crop, fruit, vegetable, or plant.
 */
export async function detectCropOrProduceImage(imgElement, language = 'en') {
  const pixelStats = analyzeCanvasPixels(imgElement);

  if (pixelStats.tooSmall) {
    return {
      isValid: false,
      labels: [],
      matchedProduce: null,
      rejectedSubject: 'low resolution',
      errorMessage: getLocalizedRejection(language, 'low resolution'),
    };
  }

  if (pixelStats.isBlank) {
    return {
      isValid: false,
      labels: [],
      matchedProduce: null,
      rejectedSubject: 'blank or solid image',
      errorMessage: getLocalizedRejection(language, 'blank image'),
    };
  }

  if (pixelStats.isDocumentOrUi) {
    return {
      isValid: false,
      labels: [],
      matchedProduce: null,
      rejectedSubject: 'screenshot or document',
      errorMessage: getLocalizedRejection(language, 'screenshot or document'),
    };
  }

  const model = await loadCropVisionModel();
  const predictions = await model.classify(imgElement, 5);
  const labels = predictions.map((p) => p.className);
  const topLabel = predictions[0]?.className || '';
  const topProb = predictions[0]?.probability || 0;
  const primarySubject = topLabel.split(',')[0].trim();

  const directMatch = predictions.find(
    (p, idx) => isDirectAgriClass(p.className) && (idx === 0 || p.probability >= 0.04)
  );

  if (directMatch) {
    // Guard against obvious UI/non-crop scenes with only a tiny fluke match
    if (
      predictions[0] !== directMatch &&
      isNonCropSubjectClass(topLabel) &&
      topProb >= 0.45 &&
      pixelStats.botanicalRatio < 0.14
    ) {
      return {
        isValid: false,
        labels,
        matchedProduce: null,
        rejectedSubject: primarySubject,
        errorMessage: getLocalizedRejection(language, primarySubject),
      };
    }

    return {
      isValid: true,
      labels,
      matchedProduce: directMatch.className.split(',')[0].trim(),
      rejectedSubject: null,
      errorMessage: null,
    };
  }

  const contextMatch = predictions.find((p) => isBotanicalContextClass(p.className));
  if (
    contextMatch &&
    (pixelStats.foliageRatio >= 0.12 || pixelStats.produceWarmRatio >= 0.14) &&
    !(isNonCropSubjectClass(topLabel) && topProb >= 0.40)
  ) {
    return {
      isValid: true,
      labels,
      matchedProduce: contextMatch.className.split(',')[0].trim(),
      rejectedSubject: null,
      errorMessage: null,
    };
  }

  // Fallback for dense close-up green crop leaves (e.g. rice/wheat/cotton/tomato leaves)
  // that ImageNet v1-1000 lacks a dedicated species label for: accept ONLY when
  // MobileNet does NOT identify a non-crop subject AND dense green foliage clearly dominates (>50%).
  const topIsExplicitNonCrop = isNonCropSubjectClass(topLabel) && topProb >= 0.12;
  const hasAnyNonCropDominance = predictions
    .slice(0, 3)
    .some((p) => isNonCropSubjectClass(p.className) && p.probability >= 0.15);

  if (!topIsExplicitNonCrop && !hasAnyNonCropDominance && topProb < 0.45 && pixelStats.foliageRatio >= 0.50) {
    return {
      isValid: true,
      labels,
      matchedProduce: 'Green crop foliage',
      rejectedSubject: null,
      errorMessage: null,
    };
  }

  return {
    isValid: false,
    labels,
    matchedProduce: null,
    rejectedSubject: primarySubject || null,
    errorMessage: getLocalizedRejection(language, primarySubject || null),
  };
}

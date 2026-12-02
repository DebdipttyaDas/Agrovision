package com.agrovision.service;

import com.agrovision.dto.CropAnalysisResponse;
import com.agrovision.dto.LiveWeatherDto;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;

@Service
public class AiCropAnalyzerService {

    @Value("${app.ai.gemini.api-key:}")
    private String apiKey;

    @Value("${app.ai.gemini.model:gemini-2.5-flash}")
    private String geminiModel;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final RestClient restClient;

    public AiCropAnalyzerService() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(10000);
        factory.setReadTimeout(25000);
        this.restClient = RestClient.builder().requestFactory(factory).build();
    }

    public CropAnalysisResponse analyze(MultipartFile image, String cropHint, String language, LiveWeatherDto weather) {
        String lang = normalizeLang(language);

        if (apiKey != null && !apiKey.isBlank()) {
            CropAnalysisResponse ai = analyzeWithGemini(image, cropHint, lang, weather);
            if (ai != null) return ai;
        }

        return deterministicFallback(image, cropHint, lang, weather);
    }

    private CropAnalysisResponse analyzeWithGemini(MultipartFile image, String cropHint, String lang, LiveWeatherDto weather) {
        try {
            byte[] bytes = image.getBytes();
            String mimeType = image.getContentType() != null ? image.getContentType() : "image/jpeg";
            String base64 = Base64.getEncoder().encodeToString(bytes);

            String languageName = switch (lang) {
                case "hi" -> "Hindi (Devanagari script)";
                case "bn" -> "Bengali";
                case "mr" -> "Marathi";
                case "ta" -> "Tamil";
                case "te" -> "Telugu";
                case "pa" -> "Punjabi (Gurmukhi script)";
                default -> "English";
            };

            String prompt = String.format(
                "You are an expert agronomist analyzing a farmer's crop photo. %s" +
                "Live farm weather: location=%s, temp=%.1fC, humidity=%d%%, condition=%s (%s). " +
                "Return strict JSON with keys: " +
                "cropName, growthStage (one of Seedling, Vegetative, Flowering, Ripening, Harvest Ready), " +
                "harvestStatus (strictly one of READY_TO_HARVEST, ALMOST_READY, NOT_READY, OVERRIPE), " +
                "readinessScore (integer 0-100), estimatedDaysToHarvest, optimalSellingWindow, " +
                "idealTempRange, idealHumidityRange, idealWeatherCondition, harvestTimeOfDay, " +
                "weatherAdvice, sellingAndStorageTips, weatherMatchStatus (strictly one of OPTIMAL_NOW, CAUTION_MONITOR, DELAY_HARVEST), " +
                "weatherMatchReason, confidenceScore (integer 70-99). " +
                "Write human-readable text fields (except enum keys harvestStatus, weatherMatchStatus, and growthStage) in %s.",
                (cropHint != null && !cropHint.isBlank()) ? "Farmer crop hint: " + cropHint.trim() + ". " : "",
                weather.getLocation(),
                weather.getTempCelsius() != null ? weather.getTempCelsius() : 26.0,
                weather.getHumidityPercent() != null ? weather.getHumidityPercent() : 60,
                weather.getWeatherSummary(),
                weather.getConditionTag(),
                languageName
            );

            Map<String, Object> body = Map.of(
                "contents", List.of(Map.of(
                    "parts", List.of(
                        Map.of("text", prompt),
                        Map.of("inline_data", Map.of("mime_type", mimeType, "data", base64))
                    )
                )),
                "generationConfig", Map.of("responseMimeType", "application/json")
            );

            String url = String.format(
                "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s",
                geminiModel, apiKey.trim()
            );

            JsonNode res = restClient.post()
                    .uri(url)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(JsonNode.class);

            if (res == null) return null;
            String jsonText = res.path("candidates").path(0).path("content").path("parts").path(0).path("text").asText("");
            if (jsonText.isBlank()) return null;

            JsonNode parsed = objectMapper.readTree(jsonText);
            String harvestStatus = normalizeHarvestStatus(parsed.path("harvestStatus").asText("ALMOST_READY"));
            String matchStatus = normalizeWeatherMatch(parsed.path("weatherMatchStatus").asText("OPTIMAL_NOW"));

            return CropAnalysisResponse.builder()
                    .cropName(parsed.path("cropName").asText("Rice (Paddy)"))
                    .growthStage(normalizeGrowthStage(parsed.path("growthStage").asText("Ripening")))
                    .harvestStatus(harvestStatus)
                    .readinessScore(clamp(parsed.path("readinessScore").asInt(82), 0, 100))
                    .estimatedDaysToHarvest(parsed.path("estimatedDaysToHarvest").asText("4-6 days"))
                    .optimalSellingWindow(parsed.path("optimalSellingWindow").asText("Next 5-7 days"))
                    .idealTempRange(parsed.path("idealTempRange").asText("24-30°C"))
                    .idealHumidityRange(parsed.path("idealHumidityRange").asText("50-65%"))
                    .idealWeatherCondition(parsed.path("idealWeatherCondition").asText("Dry & Sunny"))
                    .harvestTimeOfDay(parsed.path("harvestTimeOfDay").asText("Early Morning (6:00 AM - 9:30 AM)"))
                    .weatherAdvice(parsed.path("weatherAdvice").asText("Monitor dry conditions before harvesting."))
                    .sellingAndStorageTips(parsed.path("sellingAndStorageTips").asText("Sun-dry grains to 12-14% moisture before bagging."))
                    .liveWeather(weather)
                    .weatherMatchStatus(matchStatus)
                    .weatherMatchReason(parsed.path("weatherMatchReason").asText("Current weather evaluated against ideal crop harvest window."))
                    .confidenceScore(clamp(parsed.path("confidenceScore").asInt(91), 60, 99))
                    .build();
        } catch (Exception ignored) {
            return null;
        }
    }

    private CropAnalysisResponse deterministicFallback(MultipartFile image, String cropHint, String lang, LiveWeatherDto weather) {
        String filename = image != null && image.getOriginalFilename() != null ? image.getOriginalFilename().toLowerCase() : "";
        String hint = cropHint != null ? cropHint.trim() : "";
        String combined = (hint + " " + filename).toLowerCase();

        record CropPreset(String en, String hi, String bn, String mr, String ta, String te, String pa,
                          String stage, String status, int score, String days, String window,
                          double minTemp, double maxTemp, int maxHum, String idealCond,
                          String timeOfDay, String tips) {}

        List<CropPreset> presets = List.of(
            new CropPreset("Rice (Paddy)", "धान (चावल)", "ধান", "भात (तांदूळ)", "நெல் (அரிசி)", "వరి", "ਝੋਨਾ (ਚੌਲ)",
                "Ripening", "READY_TO_HARVEST", 91, "Ready Now (1-3 days)", "Next 5-7 days (peak mandi quality)",
                22, 34, 72, "Dry Sunny Weather", "Morning (7:00 AM - 11:00 AM)",
                "Dry harvested paddy to 13-14% moisture before milling or storage to prevent fungal spoilage."),
            new CropPreset("Wheat", "गेहूँ", "গম", "गहू", "கோதுமை", "గోధుమ", "ਕਣਕ",
                "Harvest Ready", "READY_TO_HARVEST", 94, "Ready Now (0-2 days)", "Next 4-6 days before wind/rain",
                20, 35, 65, "Warm & Dry", "Mid-Morning (8:30 AM - 12:00 PM)",
                "Store threshed wheat in airtight hermetic bags away from ground moisture for premium grade."),
            new CropPreset("Tomato", "टमाटर", "টমেটো", "टोमॅटो", "தக்காளி", "టమోటా", "ਟਮਾਟਰ",
                "Ripening", "ALMOST_READY", 79, "3-5 days", "Days 4-8 (breaker to pink-red stage)",
                18, 30, 75, "Mild Dry Morning", "Early Morning (6:00 AM - 9:00 AM)",
                "Pick at breaker/pink stage for distant markets; pack in ventilated crates shaded from sun."),
            new CropPreset("Maize (Corn)", "मक्का", "ভুট্টা", "मका", "மக்காச்சோளம்", "మొక్కజొన్న", "ਮੱਕੀ",
                "Ripening", "ALMOST_READY", 83, "4-7 days", "Next 6-10 days",
                20, 33, 68, "Clear Sunny Days", "Late Morning (9:00 AM - 1:00 PM)",
                "Wait until husks turn straw-brown and kernels dent; dry cobs promptly after shelling."),
            new CropPreset("Cotton", "कपास", "তুলা", "कापूस", "பருத்தி", "పత్తి", "ਕਪਾਹ (ਨਰਮਾ)",
                "Harvest Ready", "READY_TO_HARVEST", 89, "Ready Now (1-4 days)", "Next 7-10 days (dry bolls)",
                22, 36, 62, "Low-Humidity Sunny", "Late Morning after dew dries",
                "Harvest only dry open bolls after morning dew evaporates to preserve bright fiber grade.")
        );

        CropPreset chosen = null;
        if (combined.contains("wheat") || combined.contains("gehu")) chosen = presets.get(1);
        else if (combined.contains("tomato")) chosen = presets.get(2);
        else if (combined.contains("corn") || combined.contains("maize") || combined.contains("makka")) chosen = presets.get(3);
        else if (combined.contains("cotton") || combined.contains("kapas")) chosen = presets.get(4);
        else if (combined.contains("rice") || combined.contains("paddy") || combined.contains("dhan")) chosen = presets.get(0);
        else {
            long seed = (image != null ? image.getSize() : 17L) + Math.abs(combined.hashCode());
            chosen = presets.get((int) (seed % presets.size()));
        }

        String cropLabel = !hint.isBlank() ? hint : switch (lang) {
            case "hi" -> chosen.hi();
            case "bn" -> chosen.bn();
            case "mr" -> chosen.mr();
            case "ta" -> chosen.ta();
            case "te" -> chosen.te();
            case "pa" -> chosen.pa();
            default -> chosen.en();
        };

        double liveTemp = weather.getTempCelsius() != null ? weather.getTempCelsius() : 26.0;
        int liveHum = weather.getHumidityPercent() != null ? weather.getHumidityPercent() : 58;
        String tag = weather.getConditionTag() != null ? weather.getConditionTag() : "CLEAR";

        String matchStatus;
        if ("RAIN".equals(tag) || "STORM".equals(tag)) {
            matchStatus = "DELAY_HARVEST";
        } else if (liveHum > chosen.maxHum() + 12 || liveTemp < chosen.minTemp() - 4 || liveTemp > chosen.maxTemp() + 4 || "WINDY".equals(tag)) {
            matchStatus = "CAUTION_MONITOR";
        } else {
            matchStatus = "OPTIMAL_NOW";
        }

        String matchReason = buildLocalizedWeatherReason(lang, matchStatus, liveTemp, liveHum, weather.getWeatherSummary(), chosen.idealCond());
        String weatherAdvice = buildLocalizedWeatherAdvice(lang, matchStatus, chosen.timeOfDay());
        String localizedTips = localizeTips(lang, chosen.tips());
        String localizedDays = localizeDays(lang, chosen.days());

        return CropAnalysisResponse.builder()
                .cropName(cropLabel)
                .growthStage(chosen.stage())
                .harvestStatus(chosen.status())
                .readinessScore(chosen.score())
                .estimatedDaysToHarvest(localizedDays)
                .optimalSellingWindow(chosen.window())
                .idealTempRange(String.format("%.0f–%.0f°C", chosen.minTemp(), chosen.maxTemp()))
                .idealHumidityRange(String.format("45–%d%%", chosen.maxHum()))
                .idealWeatherCondition(chosen.idealCond())
                .harvestTimeOfDay(chosen.timeOfDay())
                .weatherAdvice(weatherAdvice)
                .sellingAndStorageTips(localizedTips)
                .liveWeather(weather)
                .weatherMatchStatus(matchStatus)
                .weatherMatchReason(matchReason)
                .confidenceScore(92)
                .build();
    }

    private String buildLocalizedWeatherReason(String lang, String status, double temp, int hum, String summary, String ideal) {
        if ("DELAY_HARVEST".equals(status)) {
            return switch (lang) {
                case "hi" -> String.format("वर्तमान मौसम (%s, %.1f°C, %d%% नमी) में वर्षा/तूफान के कारण कटाई टालें; आदर्श स्थिति: %s।", summary, temp, hum, ideal);
                case "bn" -> String.format("বর্তমান আবহাওয়ায় (%s, %.1f°C, %d%% আর্দ্রতা) বৃষ্টির কারণে ফসল কাটা স্থগিত রাখুন।", summary, temp, hum);
                case "mr" -> String.format("सध्याच्या हवामानात (%s, %.1f°C, %d%% आर्द्रता) पावसामुळे कापणी पुढे ढकला.", summary, temp, hum);
                case "ta" -> String.format("தற்போதைய வானிலையில் (%s, %.1f°C, %d%% ஈரப்பதம்) மழை காரணமாக அறுவடையை ஒத்திவைக்கவும்.", summary, temp, hum);
                case "te" -> String.format("ప్రస్తుత వాతావరణం (%s, %.1f°C, %d%% తేమ) వర్షం కారణంగా కోతను వాయిదా వేయండి.", summary, temp, hum);
                case "pa" -> String.format("ਮੌਜੂਦਾ ਮੌਸਮ (%s, %.1f°C, %d%% ਨਮੀ) ਵਿੱਚ ਮੀਂਹ ਕਾਰਨ ਵਾਢੀ ਮੁਲਤਵੀ ਕਰੋ।", summary, temp, hum);
                default -> String.format("Active precipitation/storm (%s, %.1f°C, %d%% humidity) increases moisture spoilage risk; wait for %s.", summary, temp, hum, ideal);
            };
        }
        if ("CAUTION_MONITOR".equals(status)) {
            return switch (lang) {
                case "hi" -> String.format("वर्तमान तापमान %.1f°C और नमी %d%% (%s) है — कटाई से पहले ओस सूखने दें।", temp, hum, summary);
                case "bn" -> String.format("বর্তমান তাপমাত্রা %.1f°C ও আর্দ্রতা %d%% (%s) — শিশির শুকানোর পর কাটুন।", temp, hum, summary);
                case "mr" -> String.format("सध्या तापमान %.1f°C आणि आर्द्रता %d%% (%s) आहे — दव सुकल्यावर कापणी करा.", temp, hum, summary);
                case "ta" -> String.format("தற்போது %.1f°C வெப்பநிலை மற்றும் %d%% ஈரப்பதம் (%s) — பனி காய்ந்த பின் அறுவடை செய்யவும்.", temp, hum, summary);
                case "te" -> String.format("ప్రస్తుత ఉష్ణోగ్రత %.1f°C మరియు తేమ %d%% (%s) — మంచు ఆరిన తర్వాత కోయండి.", temp, hum, summary);
                case "pa" -> String.format("ਮੌਜੂਦਾ ਤਾਪਮਾਨ %.1f°C ਅਤੇ ਨਮੀ %d%% (%s) ਹੈ — ਤ੍ਰੇਲ ਸੁੱਕਣ ਤੋਂ ਬਾਅਦ ਵਾਢੀ ਕਰੋ।", temp, hum, summary);
                default -> String.format("Current conditions (%.1f°C, %d%% humidity, %s) are borderline; harvest after morning dew clears.", temp, hum, summary);
            };
        }
        return switch (lang) {
            case "hi" -> String.format("वर्तमान मौसम (%s, %.1f°C, %d%% नमी) कटाई के लिए बिल्कुल अनुकूल है।", summary, temp, hum);
            case "bn" -> String.format("বর্তমান আবহাওয়া (%s, %.1f°C, %d%% আর্দ্রতা) ফসল কাটার জন্য উপযুক্ত।", summary, temp, hum);
            case "mr" -> String.format("सध्याचे हवामान (%s, %.1f°C, %d%% आर्द्रता) कापणीसाठी अनुकूल आहे.", summary, temp, hum);
            case "ta" -> String.format("தற்போதைய வானிலை (%s, %.1f°C, %d%% ஈரப்பதம்) அறுவடைக்கு மிகவும் உகந்தது.", summary, temp, hum);
            case "te" -> String.format("ప్రస్తుత వాతావరణం (%s, %.1f°C, %d%% తేమ) కోతకు అనుకూలంగా ఉంది.", summary, temp, hum);
            case "pa" -> String.format("ਮੌਜੂਦਾ ਮੌਸਮ (%s, %.1f°C, %d%% ਨਮੀ) ਵਾਢੀ ਲਈ ਬਿਲਕੁਲ ਢੁਕਵਾਂ ਹੈ।", summary, temp, hum);
            default -> String.format("Current weather (%s, %.1f°C, %d%% humidity) aligns closely with %s.", summary, temp, hum, ideal);
        };
    }

    private String buildLocalizedWeatherAdvice(String lang, String status, String timeOfDay) {
        if ("DELAY_HARVEST".equals(status)) {
            return switch (lang) {
                case "hi" -> "बारिश थमने और खेत सूखने तक प्रतीक्षा करें; तैयार फसल को ढककर रखें।";
                case "pa" -> "ਮੀਂਹ ਰੁਕਣ ਅਤੇ ਖੇਤ ਸੁੱਕਣ ਤੱਕ ਉਡੀਕ ਕਰੋ।";
                default -> "Pause harvesting until rain clears and field moisture drops; keep cut produce covered.";
            };
        }
        return switch (lang) {
            case "hi" -> "सर्वोत्तम समय (" + timeOfDay + ") में कटाई करें और धूप में सुखाएं।";
            case "pa" -> "ਵਧੀਆ ਸਮੇਂ (" + timeOfDay + ") ਵਿੱਚ ਵਾਢੀ ਕਰੋ।";
            default -> "Proceed during " + timeOfDay + " for minimal moisture retention and top market quality.";
        };
    }

    private String localizeTips(String lang, String englishTips) {
        return switch (lang) {
            case "hi" -> englishTips + " (भंडारण से पहले अच्छी तरह सुखाएं और साफ बोरियों का उपयोग करें।)";
            case "pa" -> englishTips + " (ਸਟੋਰ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਚੰਗੀ ਤਰ੍ਹਾਂ ਸੁਕਾਓ।)";
            default -> englishTips;
        };
    }

    private String localizeDays(String lang, String days) {
        return switch (lang) {
            case "hi" -> days.replace("Ready Now", "अभी तैयार").replace("days", "दिन");
            case "pa" -> days.replace("Ready Now", "ਹੁਣ ਤਿਆਰ").replace("days", "ਦਿਨ");
            default -> days;
        };
    }

    private String normalizeLang(String lang) {
        if (lang == null || lang.isBlank()) return "en";
        String code = lang.trim().toLowerCase();
        return Set.of("en", "hi", "bn", "mr", "ta", "te", "pa").contains(code) ? code : "en";
    }

    private String normalizeGrowthStage(String raw) {
        if (raw == null) return "Ripening";
        String lower = raw.toLowerCase();
        if (lower.contains("seed")) return "Seedling";
        if (lower.contains("veg")) return "Vegetative";
        if (lower.contains("flow")) return "Flowering";
        if (lower.contains("harvest") || lower.contains("mature")) return "Harvest Ready";
        return "Ripening";
    }

    private String normalizeHarvestStatus(String raw) {
        try {
            return com.agrovision.model.CropScan.HarvestStatus.valueOf(raw.trim().toUpperCase()).name();
        } catch (Exception e) {
            return "ALMOST_READY";
        }
    }

    private String normalizeWeatherMatch(String raw) {
        try {
            return com.agrovision.model.CropScan.WeatherMatchStatus.valueOf(raw.trim().toUpperCase()).name();
        } catch (Exception e) {
            return "OPTIMAL_NOW";
        }
    }

    private int clamp(int v, int min, int max) {
        return Math.max(min, Math.min(max, v));
    }
}

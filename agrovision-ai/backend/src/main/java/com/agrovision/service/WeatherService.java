package com.agrovision.service;

import com.agrovision.dto.LiveWeatherDto;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Service
public class WeatherService {

    @Value("${app.weather.openweather.api-key:}")
    private String apiKey;

    private final RestClient restClient;

    public WeatherService() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000);
        factory.setReadTimeout(7000);
        this.restClient = RestClient.builder().requestFactory(factory).build();
    }

    public LiveWeatherDto fetchWeather(String location, Double lat, Double lon) {
        String cleanLocation = (location != null && !location.trim().isEmpty()) ? location.trim() : null;

        if (apiKey != null && !apiKey.isBlank()) {
            LiveWeatherDto owm = fetchFromOpenWeather(cleanLocation, lat, lon);
            if (owm != null) return owm;
        }

        LiveWeatherDto openMeteo = fetchFromOpenMeteo(cleanLocation, lat, lon);
        if (openMeteo != null) return openMeteo;

        return LiveWeatherDto.builder()
                .location(cleanLocation != null ? cleanLocation : "Farm Region")
                .tempCelsius(27.0)
                .humidityPercent(58)
                .windSpeedKmh(9.5)
                .rainMm(0.0)
                .weatherSummary("Clear Sky")
                .conditionTag("CLEAR")
                .build();
    }

    private LiveWeatherDto fetchFromOpenWeather(String location, Double lat, Double lon) {
        try {
            String url;
            if (lat != null && lon != null) {
                url = String.format("https://api.openweathermap.org/data/2.5/weather?lat=%s&lon=%s&units=metric&appid=%s",
                        lat, lon, URLEncoder.encode(apiKey.trim(), StandardCharsets.UTF_8));
            } else {
                String query = location != null ? location : "Nagpur";
                url = String.format("https://api.openweathermap.org/data/2.5/weather?q=%s&units=metric&appid=%s",
                        URLEncoder.encode(query, StandardCharsets.UTF_8), URLEncoder.encode(apiKey.trim(), StandardCharsets.UTF_8));
            }
            JsonNode root = restClient.get().uri(url).retrieve().body(JsonNode.class);
            if (root == null || root.path("main").isMissingNode()) return null;

            double temp = root.path("main").path("temp").asDouble(26.0);
            int humidity = root.path("main").path("humidity").asInt(60);
            double windMs = root.path("wind").path("speed").asDouble(2.5);
            double rain = root.path("rain").path("1h").asDouble(0.0);
            int weatherId = root.path("weather").isArray() && !root.path("weather").isEmpty()
                    ? root.path("weather").get(0).path("id").asInt(800) : 800;
            String desc = root.path("weather").isArray() && !root.path("weather").isEmpty()
                    ? root.path("weather").get(0).path("description").asText("Clear") : "Clear";
            String resolvedName = root.path("name").asText(location != null ? location : "Farm Location");

            String tag = mapOpenWeatherTag(weatherId, windMs * 3.6);
            return LiveWeatherDto.builder()
                    .location(resolvedName)
                    .tempCelsius(Math.round(temp * 10.0) / 10.0)
                    .humidityPercent(humidity)
                    .windSpeedKmh(Math.round(windMs * 3.6 * 10.0) / 10.0)
                    .rainMm(rain)
                    .weatherSummary(capitalize(desc))
                    .conditionTag(tag)
                    .build();
        } catch (Exception ignored) {
            return null;
        }
    }

    private LiveWeatherDto fetchFromOpenMeteo(String location, Double lat, Double lon) {
        try {
            Double targetLat = lat;
            Double targetLon = lon;
            String resolvedName = location;

            if (targetLat == null || targetLon == null) {
                String query = location != null ? location : "Nagpur";
                String geoUrl = "https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&format=json&name="
                        + URLEncoder.encode(query, StandardCharsets.UTF_8);
                JsonNode geo = restClient.get().uri(geoUrl).retrieve().body(JsonNode.class);
                if (geo != null && geo.path("results").isArray() && !geo.path("results").isEmpty()) {
                    JsonNode first = geo.path("results").get(0);
                    targetLat = first.path("latitude").asDouble();
                    targetLon = first.path("longitude").asDouble();
                    String city = first.path("name").asText(query);
                    String admin1 = first.path("admin1").asText("");
                    resolvedName = admin1.isEmpty() ? city : city + ", " + admin1;
                } else {
                    targetLat = 21.1458;
                    targetLon = 79.0882;
                    resolvedName = location != null ? location : "Nagpur, India";
                }
            } else if (resolvedName == null) {
                resolvedName = String.format("GPS (%.2f, %.2f)", targetLat, targetLon);
            }

            String forecastUrl = String.format(
                    "https://api.open-meteo.com/v1/forecast?latitude=%s&longitude=%s&current=temperature_2m,relative_humidity_2m,rain,wind_speed_10m,weather_code",
                    targetLat, targetLon);
            JsonNode forecast = restClient.get().uri(forecastUrl).retrieve().body(JsonNode.class);
            if (forecast == null || forecast.path("current").isMissingNode()) return null;

            JsonNode current = forecast.path("current");
            double temp = current.path("temperature_2m").asDouble(26.0);
            int humidity = current.path("relative_humidity_2m").asInt(60);
            double rain = current.path("rain").asDouble(0.0);
            double windKmh = current.path("wind_speed_10m").asDouble(8.0);
            int wmo = current.path("weather_code").asInt(0);

            String tag = mapWmoTag(wmo, windKmh, rain);
            String summary = mapWmoSummary(wmo);

            return LiveWeatherDto.builder()
                    .location(resolvedName)
                    .tempCelsius(Math.round(temp * 10.0) / 10.0)
                    .humidityPercent(humidity)
                    .windSpeedKmh(Math.round(windKmh * 10.0) / 10.0)
                    .rainMm(rain)
                    .weatherSummary(summary)
                    .conditionTag(tag)
                    .build();
        } catch (Exception ignored) {
            return null;
        }
    }

    private String mapOpenWeatherTag(int id, double windKmh) {
        if (id >= 200 && id < 300) return "STORM";
        if (id >= 300 && id < 600) return "RAIN";
        if (windKmh >= 30.0) return "WINDY";
        if (id == 801 || id == 802) return "PARTLY_CLOUDY";
        if (id >= 803) return "CLOUDY";
        return "CLEAR";
    }

    private String mapWmoTag(int wmo, double windKmh, double rainMm) {
        if (wmo >= 95) return "STORM";
        if ((wmo >= 51 && wmo <= 86) || rainMm > 0.2) return "RAIN";
        if (windKmh >= 30.0) return "WINDY";
        if (wmo == 1 || wmo == 2) return "PARTLY_CLOUDY";
        if (wmo == 3 || wmo == 45 || wmo == 48) return "CLOUDY";
        return "CLEAR";
    }

    private String mapWmoSummary(int wmo) {
        if (wmo == 0) return "Clear Sky";
        if (wmo == 1 || wmo == 2) return "Partly Cloudy";
        if (wmo == 3) return "Overcast";
        if (wmo == 45 || wmo == 48) return "Foggy";
        if (wmo >= 51 && wmo <= 57) return "Light Drizzle";
        if (wmo >= 61 && wmo <= 67) return "Rainy";
        if (wmo >= 80 && wmo <= 82) return "Rain Showers";
        if (wmo >= 95) return "Thunderstorm";
        return "Fair Weather";
    }

    private String capitalize(String s) {
        if (s == null || s.isEmpty()) return s;
        return Character.toUpperCase(s.charAt(0)) + s.substring(1);
    }
}

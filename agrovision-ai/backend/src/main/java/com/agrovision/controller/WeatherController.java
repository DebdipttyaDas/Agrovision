package com.agrovision.controller;

import com.agrovision.dto.LiveWeatherDto;
import com.agrovision.model.Farmer;
import com.agrovision.repository.FarmerRepository;
import com.agrovision.service.WeatherService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/weather")
public class WeatherController {
    private final WeatherService weatherService;
    private final FarmerRepository farmerRepository;

    public WeatherController(WeatherService weatherService, FarmerRepository farmerRepository) {
        this.weatherService = weatherService;
        this.farmerRepository = farmerRepository;
    }

    @GetMapping("/current")
    public ResponseEntity<LiveWeatherDto> current(
            Authentication authentication,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lon) {
        String effectiveLocation = location;
        if ((effectiveLocation == null || effectiveLocation.isBlank()) && (lat == null || lon == null) && authentication != null) {
            effectiveLocation = farmerRepository.findByEmail(authentication.getName())
                    .map(Farmer::getFarmLocation)
                    .orElse(null);
        }
        return ResponseEntity.ok(weatherService.fetchWeather(effectiveLocation, lat, lon));
    }
}

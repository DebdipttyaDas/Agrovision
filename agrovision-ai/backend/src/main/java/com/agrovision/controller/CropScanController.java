package com.agrovision.controller;

import com.agrovision.dto.CropAnalysisResponse;
import com.agrovision.model.CropScan;
import com.agrovision.model.Farmer;
import com.agrovision.repository.FarmerRepository;
import com.agrovision.service.AiCropAnalyzerService;
import com.agrovision.service.CropScanService;
import com.agrovision.service.FileStorageService;
import com.agrovision.service.WeatherService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/crops")
public class CropScanController {
    private final FileStorageService fileStorageService;
    private final WeatherService weatherService;
    private final AiCropAnalyzerService aiCropAnalyzerService;
    private final CropScanService cropScanService;
    private final FarmerRepository farmerRepository;

    public CropScanController(FileStorageService fileStorageService, WeatherService weatherService,
                              AiCropAnalyzerService aiCropAnalyzerService, CropScanService cropScanService, FarmerRepository farmerRepository) {
        this.fileStorageService = fileStorageService;
        this.weatherService = weatherService;
        this.aiCropAnalyzerService = aiCropAnalyzerService;
        this.cropScanService = cropScanService;
        this.farmerRepository = farmerRepository;
    }

    private Farmer getAuthenticatedFarmer() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return farmerRepository.findByEmail(email).orElseThrow();
    }

    @PostMapping("/analyze")
    public ResponseEntity<CropAnalysisResponse> analyze(
            @RequestParam("image") MultipartFile image,
            @RequestParam(required = false) String cropHint,
            @RequestParam(required = false) String detectedLabels,
            @RequestParam(required = false) String language,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lon) throws IOException {
        Farmer farmer = getAuthenticatedFarmer();
        String effectiveLanguage = (language != null && !language.isBlank()) ? language : farmer.getPreferredLanguage();
        String effectiveLocation = (location != null && !location.isBlank()) ? location : farmer.getFarmLocation();

        var weather = weatherService.fetchWeather(effectiveLocation, lat, lon);
        // Validate and analyze BEFORE persisting the uploaded file or database record
        var analysis = aiCropAnalyzerService.analyze(image, cropHint, detectedLabels, effectiveLanguage, weather);
        String imageUrl = fileStorageService.store(image);

        CropScan scan = CropScan.builder()
                .farmer(farmer)
                .imageUrl(imageUrl)
                .languageCode(effectiveLanguage != null ? effectiveLanguage : "en")
                .cropName(analysis.getCropName())
                .growthStage(analysis.getGrowthStage())
                .harvestStatus(CropScan.HarvestStatus.valueOf(analysis.getHarvestStatus()))
                .readinessScore(analysis.getReadinessScore())
                .estimatedDaysToHarvest(analysis.getEstimatedDaysToHarvest())
                .optimalSellingWindow(analysis.getOptimalSellingWindow())
                .idealTempRange(analysis.getIdealTempRange())
                .idealHumidityRange(analysis.getIdealHumidityRange())
                .idealWeatherCondition(analysis.getIdealWeatherCondition())
                .harvestTimeOfDay(analysis.getHarvestTimeOfDay())
                .weatherAdvice(analysis.getWeatherAdvice())
                .sellingAndStorageTips(analysis.getSellingAndStorageTips())
                .liveWeatherLocation(weather.getLocation())
                .liveTempCelsius(weather.getTempCelsius())
                .liveHumidityPercent(weather.getHumidityPercent())
                .liveWeatherSummary(weather.getWeatherSummary())
                .weatherMatchStatus(CropScan.WeatherMatchStatus.valueOf(analysis.getWeatherMatchStatus()))
                .weatherMatchReason(analysis.getWeatherMatchReason())
                .confidenceScore(analysis.getConfidenceScore())
                .build();

        CropScan saved = cropScanService.save(scan);
        return new ResponseEntity<>(cropScanService.toResponse(saved), HttpStatus.CREATED);
    }

    @GetMapping("/history")
    public ResponseEntity<List<CropAnalysisResponse>> history() {
        return ResponseEntity.ok(cropScanService.getHistory(getAuthenticatedFarmer()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CropAnalysisResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(cropScanService.getByIdForFarmer(id, getAuthenticatedFarmer()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        cropScanService.deleteForFarmer(id, getAuthenticatedFarmer());
        return ResponseEntity.noContent().build();
    }
}

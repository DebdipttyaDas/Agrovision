package com.agrovision.service;

import com.agrovision.dto.CropAnalysisResponse;
import com.agrovision.dto.LiveWeatherDto;
import com.agrovision.model.CropScan;
import com.agrovision.model.Farmer;
import com.agrovision.repository.CropScanRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;

@Service
public class CropScanService {
    private final CropScanRepository cropScanRepository;
    private final FileStorageService fileStorageService;

    public CropScanService(CropScanRepository cropScanRepository, FileStorageService fileStorageService) {
        this.cropScanRepository = cropScanRepository;
        this.fileStorageService = fileStorageService;
    }

    public CropScan save(CropScan scan) {
        return cropScanRepository.save(scan);
    }

    public List<CropAnalysisResponse> getHistory(Farmer farmer) {
        return cropScanRepository.findByFarmerOrderByScannedAtDesc(farmer)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public CropAnalysisResponse getByIdForFarmer(Long id, Farmer farmer) {
        CropScan scan = cropScanRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Crop scan not found"));
        if (!scan.getFarmer().getId().equals(farmer.getId())) {
            throw new AccessDeniedException("You do not have access to this scan");
        }
        return toResponse(scan);
    }

    public void deleteForFarmer(Long id, Farmer farmer) {
        CropScan scan = cropScanRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Crop scan not found"));
        if (!scan.getFarmer().getId().equals(farmer.getId())) {
            throw new AccessDeniedException("You do not have permission to delete this scan");
        }
        fileStorageService.deleteByUrl(scan.getImageUrl());
        cropScanRepository.delete(scan);
    }

    public CropAnalysisResponse toResponse(CropScan scan) {
        LiveWeatherDto liveWeather = LiveWeatherDto.builder()
                .location(scan.getLiveWeatherLocation())
                .tempCelsius(scan.getLiveTempCelsius())
                .humidityPercent(scan.getLiveHumidityPercent())
                .weatherSummary(scan.getLiveWeatherSummary())
                .conditionTag(inferConditionTag(scan.getLiveWeatherSummary()))
                .build();

        return CropAnalysisResponse.builder()
                .id(scan.getId())
                .imageUrl(scan.getImageUrl())
                .cropName(scan.getCropName())
                .growthStage(scan.getGrowthStage())
                .harvestStatus(scan.getHarvestStatus().name())
                .readinessScore(scan.getReadinessScore())
                .estimatedDaysToHarvest(scan.getEstimatedDaysToHarvest())
                .optimalSellingWindow(scan.getOptimalSellingWindow())
                .idealTempRange(scan.getIdealTempRange())
                .idealHumidityRange(scan.getIdealHumidityRange())
                .idealWeatherCondition(scan.getIdealWeatherCondition())
                .harvestTimeOfDay(scan.getHarvestTimeOfDay())
                .weatherAdvice(scan.getWeatherAdvice())
                .sellingAndStorageTips(scan.getSellingAndStorageTips())
                .liveWeather(liveWeather)
                .weatherMatchStatus(scan.getWeatherMatchStatus() != null ? scan.getWeatherMatchStatus().name() : "OPTIMAL_NOW")
                .weatherMatchReason(scan.getWeatherMatchReason())
                .confidenceScore(scan.getConfidenceScore())
                .scannedAt(scan.getScannedAt() != null ? scan.getScannedAt().toString() : null)
                .build();
    }

    private String inferConditionTag(String summary) {
        if (summary == null) return "CLEAR";
        String lower = summary.toLowerCase();
        if (lower.contains("storm") || lower.contains("thunder")) return "STORM";
        if (lower.contains("rain") || lower.contains("drizzle")) return "RAIN";
        if (lower.contains("wind")) return "WINDY";
        if (lower.contains("partly")) return "PARTLY_CLOUDY";
        if (lower.contains("cloud") || lower.contains("overcast") || lower.contains("fog")) return "CLOUDY";
        return "CLEAR";
    }
}

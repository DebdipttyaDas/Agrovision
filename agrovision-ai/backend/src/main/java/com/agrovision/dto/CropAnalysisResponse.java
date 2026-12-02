package com.agrovision.dto;

import com.agrovision.model.CropScan;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CropAnalysisResponse {
    private Long id;
    private String imageUrl;
    private String cropName;
    private String growthStage;
    private String harvestStatus;
    private Integer readinessScore;
    private String estimatedDaysToHarvest;
    private String optimalSellingWindow;
    private String idealTempRange;
    private String idealHumidityRange;
    private String idealWeatherCondition;
    private String harvestTimeOfDay;
    private String weatherAdvice;
    private String sellingAndStorageTips;
    private LiveWeatherDto liveWeather;
    private String weatherMatchStatus;
    private String weatherMatchReason;
    private Integer confidenceScore;
    private String scannedAt;
}

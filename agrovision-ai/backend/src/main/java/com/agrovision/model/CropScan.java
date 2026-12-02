package com.agrovision.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "crop_scans")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CropScan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "farmer_id", nullable = false)
    private Farmer farmer;

    @Column(name = "image_url", nullable = false, columnDefinition = "MEDIUMTEXT")
    private String imageUrl;

    @Builder.Default
    @Column(name = "language_code")
    private String languageCode = "en";

    @Column(name = "crop_name", nullable = false)
    private String cropName;

    @Column(name = "growth_stage", nullable = false)
    private String growthStage;

    @Enumerated(EnumType.STRING)
    @Column(name = "harvest_status", nullable = false)
    private HarvestStatus harvestStatus;

    @Column(name = "readiness_score", nullable = false)
    private Integer readinessScore;

    @Column(name = "estimated_days_to_harvest", nullable = false)
    private String estimatedDaysToHarvest;

    @Column(name = "optimal_selling_window", nullable = false)
    private String optimalSellingWindow;

    @Column(name = "ideal_temp_range", nullable = false)
    private String idealTempRange;

    @Column(name = "ideal_humidity_range", nullable = false)
    private String idealHumidityRange;

    @Column(name = "ideal_weather_condition", nullable = false)
    private String idealWeatherCondition;

    @Column(name = "harvest_time_of_day", nullable = false)
    private String harvestTimeOfDay;

    @Column(name = "weather_advice", columnDefinition = "TEXT", nullable = false)
    private String weatherAdvice;

    @Column(name = "selling_and_storage_tips", columnDefinition = "TEXT", nullable = false)
    private String sellingAndStorageTips;

    @Column(name = "live_weather_location")
    private String liveWeatherLocation;

    @Column(name = "live_temp_celsius")
    private Double liveTempCelsius;

    @Column(name = "live_humidity_percent")
    private Integer liveHumidityPercent;

    @Column(name = "live_weather_summary")
    private String liveWeatherSummary;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(name = "weather_match_status")
    private WeatherMatchStatus weatherMatchStatus = WeatherMatchStatus.OPTIMAL_NOW;

    @Column(name = "weather_match_reason", columnDefinition = "TEXT")
    private String weatherMatchReason;

    @Column(name = "confidence_score", nullable = false)
    private Integer confidenceScore;

    @Builder.Default
    @Column(name = "scanned_at")
    private LocalDateTime scannedAt = LocalDateTime.now();

    public enum HarvestStatus {
        READY_TO_HARVEST, ALMOST_READY, NOT_READY, OVERRIPE
    }

    public enum WeatherMatchStatus {
        OPTIMAL_NOW, CAUTION_MONITOR, DELAY_HARVEST
    }
}

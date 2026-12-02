package com.agrovision.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LiveWeatherDto {
    private String location;
    private Double tempCelsius;
    private Integer humidityPercent;
    private Double windSpeedKmh;
    private Double rainMm;
    private String weatherSummary;
    private String conditionTag; // CLEAR, PARTLY_CLOUDY, CLOUDY, RAIN, STORM, WINDY
}

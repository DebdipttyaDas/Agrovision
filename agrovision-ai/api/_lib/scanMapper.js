function inferConditionTag(summary) {
  if (!summary) return 'CLEAR';
  const lower = String(summary).toLowerCase();
  if (lower.includes('storm') || lower.includes('thunder')) return 'STORM';
  if (lower.includes('rain') || lower.includes('drizzle')) return 'RAIN';
  if (lower.includes('wind')) return 'WINDY';
  if (lower.includes('partly')) return 'PARTLY_CLOUDY';
  if (lower.includes('cloud') || lower.includes('overcast') || lower.includes('fog')) return 'CLOUDY';
  return 'CLEAR';
}

function toScanResponse(row, liveWeatherOverride = null) {
  const liveWeather = liveWeatherOverride || {
    location: row.live_weather_location,
    tempCelsius: row.live_temp_celsius,
    humidityPercent: row.live_humidity_percent,
    weatherSummary: row.live_weather_summary,
    conditionTag: inferConditionTag(row.live_weather_summary),
  };

  return {
    id: Number(row.id),
    imageUrl: row.image_url,
    cropName: row.crop_name,
    growthStage: row.growth_stage,
    harvestStatus: row.harvest_status,
    readinessScore: row.readiness_score,
    estimatedDaysToHarvest: row.estimated_days_to_harvest,
    optimalSellingWindow: row.optimal_selling_window,
    idealTempRange: row.ideal_temp_range,
    idealHumidityRange: row.ideal_humidity_range,
    idealWeatherCondition: row.ideal_weather_condition,
    harvestTimeOfDay: row.harvest_time_of_day,
    weatherAdvice: row.weather_advice,
    sellingAndStorageTips: row.selling_and_storage_tips,
    liveWeather,
    weatherMatchStatus: row.weather_match_status || 'OPTIMAL_NOW',
    weatherMatchReason: row.weather_match_reason,
    confidenceScore: row.confidence_score,
    scannedAt: row.scanned_at ? new Date(row.scanned_at).toISOString() : null,
  };
}

module.exports = { toScanResponse };

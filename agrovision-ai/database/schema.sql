CREATE DATABASE IF NOT EXISTS agrovision_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE agrovision_db;

CREATE TABLE IF NOT EXISTS farmers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    farm_location VARCHAR(150),
    preferred_language VARCHAR(10) DEFAULT 'en',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS crop_scans (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    farmer_id BIGINT NOT NULL,
    image_url MEDIUMTEXT NOT NULL,
    language_code VARCHAR(10) DEFAULT 'en',
    crop_name VARCHAR(150) NOT NULL,
    growth_stage VARCHAR(150) NOT NULL,
    harvest_status ENUM('READY_TO_HARVEST', 'ALMOST_READY', 'NOT_READY', 'OVERRIPE') NOT NULL,
    readiness_score INT NOT NULL,
    estimated_days_to_harvest VARCHAR(150) NOT NULL,
    optimal_selling_window VARCHAR(255) NOT NULL,
    ideal_temp_range VARCHAR(100) NOT NULL,
    ideal_humidity_range VARCHAR(100) NOT NULL,
    ideal_weather_condition VARCHAR(255) NOT NULL,
    harvest_time_of_day VARCHAR(150) NOT NULL,
    weather_advice TEXT NOT NULL,
    selling_and_storage_tips TEXT NOT NULL,
    live_weather_location VARCHAR(150),
    live_temp_celsius DOUBLE,
    live_humidity_percent INT,
    live_weather_summary VARCHAR(150),
    weather_match_status ENUM('OPTIMAL_NOW', 'CAUTION_MONITOR', 'DELAY_HARVEST') DEFAULT 'OPTIMAL_NOW',
    weather_match_reason TEXT,
    confidence_score INT NOT NULL,
    scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_crop_scans_farmer FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

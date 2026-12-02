# Master Build Plan: AgroVision AI (AI Crop Detector Platform)

> **Instructions for Antigravity / AI Coding Agent:**
> Execute this plan autonomously from start to finish. Build the complete monorepo (MySQL database scripts, Spring Boot backend, and React.js frontend with **Lenis**, **React Bits**, **Custom Motion Graphics**, **Live Weather Integration**, and **Indian Regional Language Support**). Do not skip files, do not leave placeholder `// TODO` logic, do not rely on external broken animation URLs (build all motion graphics as self-contained SVG + Framer Motion + GSAP components), and verify both backend compilation (`mvn clean compile`) and frontend build (`npm run build`) before finishing.

---

## 1. Project Overview & Core Features

**AgroVision AI** is a full-stack web application designed for farmers to determine crop harvest readiness using AI image analysis, live local weather matching, regional language accessibility, and rich interactive motion graphics.

### Required Features
1. **Farmer Authentication**: Secure Sign Up, Login, and Logout using JWT (JSON Web Tokens) and BCrypt password hashing. Stores farmer's `farmLocation` and `preferredLanguage`.
2. **Crop Image Upload**: Drag-and-drop or camera/file upload with instant image preview and file validation (JPEG, PNG, WEBP up to 10MB), plus optional GPS/city location override.
3. **AI Crop Analysis Engine**: Upon uploading a crop image, the system analyzes it and returns:
   - **Crop Identification**: Name of the detected crop and current growth stage (*Seedling, Vegetative, Flowering, Ripening, Mature*).
   - **Harvest Readiness Status**: Clear status (`READY_TO_HARVEST`, `ALMOST_READY`, `NOT_READY`, or `OVERRIPE`) with a `0–100%` readiness score.
   - **Exact Suitable Weather Conditions for Harvesting**: Ideal temperature range, optimal humidity, wind/rainfall suitability, and time-of-day harvesting advice specific to that crop.
   - **Approximate Harvest & Selling Period**: Estimated days remaining until the crop is fully grown and ready to be plucked and sold (e.g., `"Ready Now — Optimal window: Next 4–6 days"` or `"12–16 days remaining"`), plus post-harvest storage/selling tips.
4. **Live Local Weather & Harvest Suitability Match**:
   - Fetches real-time weather (temperature, humidity, wind speed, rain/sky condition) for the farmer's farm location or browser GPS coordinates.
   - Automatically compares **Current Live Weather vs. Ideal Harvest Weather** and outputs a clear verdict badge: `OPTIMAL_NOW`, `CAUTION_MONITOR`, or `DELAY_HARVEST` with a brief explanation.
5. **Regional Indian Language Support (i18n)**:
   - Seamless language switcher in the Navbar supporting **English (`en`)**, **Hindi (`hi`)**, **Bengali (`bn`)**, **Marathi (`mr`)**, **Tamil (`ta`)**, **Telugu (`te`)**, and **Punjabi (`pa`)**.
   - Translates all UI labels, navigation, buttons, and status badges using `react-i18next`.
   - Passes the selected `language` code to the Spring Boot backend so the AI generates the crop analysis report directly in the farmer's chosen language.
6. **Farmer Dashboard & Scan History**: Farmers can view all previous crop scans, inspect detailed reports, and delete old scans.
7. **Smooth Animations, React Bits & Motion Graphics**:
   - Smooth inertia scrolling via **Lenis** synchronized with **GSAP ScrollTrigger**.
   - Interactive UI primitives inspired by/using **React Bits**.
   - Custom procedural **Motion Graphics** (animated SVG crop growth lifecycle, AI HUD laser scanner overlay, reactive animated weather graphics, radial readiness gauge, and parallax hero visuals) with full `prefers-reduced-motion` accessibility support.

---

## 2. Tech Stack & Monorepo Structure

### Tech Stack
- **Frontend**: React 18+ (Vite), Tailwind CSS, React Router DOM, Axios, Lucide React, **Lenis** (`lenis`), **GSAP** (`gsap` with `ScrollTrigger`), **Framer Motion** (`framer-motion`), and **i18next** (`i18next`, `react-i18next`).
- **Backend**: Java 17+, Spring Boot 3.3+, Spring Web, Spring Data JPA, Spring Security (JWT), Validation, Lombok.
- **Database**: MySQL 8.0+.
- **AI Vision Integration**: Google Gemini Vision API (`gemini-2.5-flash` via Spring `RestClient`) returning strict structured JSON localized to the requested language, **with an automatic deterministic fallback/demo analyzer** if `GEMINI_API_KEY` is not yet configured.
- **Live Weather Integration**: OpenWeatherMap API (when `OPENWEATHER_API_KEY` is configured) with an automatic **free zero-key Open-Meteo API fallback** (Geocoding + Forecast APIs) so live local weather works immediately out of the box.

### Directory Layout
Create the following root folder structure:
```text
agrovision-ai/
├── database/
│   └── schema.sql
├── backend/
│   ├── pom.xml
│   ├── uploads/                          # Auto-created directory for stored crop images
│   └── src/main/
│       ├── resources/
│       │   └── application.properties
│       └── java/com/agrovision/
│           ├── AgroVisionApplication.java
│           ├── config/
│           │   ├── SecurityConfig.java
│           │   ├── CorsConfig.java
│           │   └── WebMvcConfig.java     # Serves /uploads/** statically
│           ├── security/
│           │   ├── JwtUtil.java
│           │   ├── JwtAuthFilter.java
│           │   └── CustomUserDetailsService.java
│           ├── model/
│           │   ├── Farmer.java
│           │   └── CropScan.java
│           ├── repository/
│           │   ├── FarmerRepository.java
│           │   └── CropScanRepository.java
│           ├── dto/
│           │   ├── AuthRequest.java
│           │   ├── RegisterRequest.java
│           │   ├── AuthResponse.java
│           │   ├── LiveWeatherDto.java
│           │   └── CropAnalysisResponse.java
│           ├── service/
│           │   ├── AuthService.java
│           │   ├── FileStorageService.java
│           │   ├── WeatherService.java
│           │   ├── AiCropAnalyzerService.java
│           │   └── CropScanService.java
│           └── controller/
│               ├── AuthController.java
│               ├── WeatherController.java
│               └── CropScanController.java
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── i18n/
│       │   ├── i18n.js
│       │   └── locales/
│       │       ├── en.json
│       │       ├── hi.json
│       │       ├── bn.json
│       │       ├── mr.json
│       │       ├── ta.json
│       │       ├── te.json
│       │       └── pa.json
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   └── LenisProvider.jsx
│       ├── services/
│       │   └── api.js
│       ├── components/
│       │   ├── reactbits/                # React Bits animated components
│       │   │   ├── Aurora.jsx
│       │   │   ├── SplitText.jsx
│       │   │   ├── SpotlightCard.jsx
│       │   │   ├── Magnet.jsx
│       │   │   ├── CountUp.jsx
│       │   │   └── AnimatedContent.jsx
│       │   ├── motion/                   # Custom Motion Graphics components
│       │   │   ├── HeroAgriFieldMotion.jsx
│       │   │   ├── AiLaserScannerMotion.jsx
│       │   │   ├── CropGrowthTimelineMotion.jsx
│       │   │   ├── WeatherMotionGraphic.jsx
│       │   │   ├── ReadinessRadialGaugeMotion.jsx
│       │   │   └── PageTransitionMotion.jsx
│       │   ├── Navbar.jsx
│       │   ├── LanguageSwitcher.jsx
│       │   ├── LiveWeatherWidget.jsx
│       │   ├── ProtectedRoute.jsx
│       │   ├── CropUploader.jsx
│       │   ├── AnalysisResultCard.jsx
│       │   └── ScanHistoryGrid.jsx
│       └── pages/
│           ├── LandingPage.jsx
│           ├── LoginPage.jsx
│           ├── RegisterPage.jsx
│           └── DashboardPage.jsx
└── README.md
```

---

## 3. Database Design (MySQL)

Create `database/schema.sql` using `utf8mb4` character set so all Indian regional scripts (Devanagari, Bengali, Tamil, Telugu, Gurmukhi) store cleanly without corruption:

```sql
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
    image_url VARCHAR(500) NOT NULL,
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
```

---

## 4. Backend Specifications (Spring Boot)

### 4.1 Dependencies (`backend/pom.xml`)
- `spring-boot-starter-web`
- `spring-boot-starter-data-jpa`
- `spring-boot-starter-security`
- `spring-boot-starter-validation`
- `mysql-connector-j` (runtime)
- `io.jsonwebtoken:jjwt-api`, `jjwt-impl`, `jjwt-jackson` (v0.12.6)
- `lombok`

### 4.2 Configuration (`application.properties`)
```properties
server.port=8080
spring.datasource.url=${DB_URL:jdbc:mysql://localhost:3306/agrovision_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&characterEncoding=UTF-8}
spring.datasource.username=${DB_USERNAME:root}
spring.datasource.password=${DB_PASSWORD:root}
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false

spring.servlet.multipart.max-file-size=10MB
spring.servlet.multipart.max-request-size=10MB

app.jwt.secret=${JWT_SECRET:AgroVisionSuperSecretKeyForJwtSigning2026MustBeLongEnough!}
app.jwt.expiration-ms=86400000
app.upload.dir=uploads

app.ai.gemini.api-key=${GEMINI_API_KEY:}
app.ai.gemini.model=gemini-2.5-flash

app.weather.openweather.api-key=${OPENWEATHER_API_KEY:}
```

### 4.3 REST API Endpoints

| Method | Endpoint | Auth | Request | Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | `{ fullName, email, password, farmLocation, preferredLanguage }` | `201 Created`: `{ token, farmer }` |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | `200 OK`: `{ token, farmer }` |
| `GET` | `/api/auth/me` | Bearer JWT | — | `200 OK`: `{ id, fullName, email, farmLocation, preferredLanguage }` |
| `PATCH` | `/api/auth/language` | Bearer JWT | `{ language: "hi" }` | `200 OK`: Updated farmer profile |
| `GET` | `/api/weather/current` | Bearer JWT | Query params: `location` (optional) OR `lat` & `lon` (optional) | `200 OK`: `LiveWeatherDto` |
| `POST` | `/api/crops/analyze` | Bearer JWT | `multipart/form-data`: `image` (File), `cropHint` (optional), `language` (default `en`), `location` (optional), `lat` & `lon` (optional) | `201 Created`: Full `CropAnalysisResponse` JSON with live weather match |
| `GET` | `/api/crops/history` | Bearer JWT | — | `200 OK`: List of `CropAnalysisResponse` sorted by `scannedAt DESC` |
| `GET` | `/api/crops/{id}` | Bearer JWT | — | `200 OK`: Single `CropAnalysisResponse` (verified to belong to logged-in farmer) |
| `DELETE` | `/api/crops/{id}` | Bearer JWT | — | `204 No Content` (verified to belong to logged-in farmer) |

### 4.4 Live Weather Service (`WeatherService.java`)
Implement a two-tier live weather fetcher:
1. **Primary Mode (when `OPENWEATHER_API_KEY` is set)**:
   - Calls OpenWeatherMap Current Weather API by city name or `lat`/`lon` (`units=metric`).
2. **Automatic Free Zero-Key Fallback (Open-Meteo)**:
   - If `OPENWEATHER_API_KEY` is blank, resolve city name via Open-Meteo Geocoding API (`https://geocoding-api.open-meteo.com/v1/search?name={location}&count=1`), then fetch real-time conditions from `https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m,rain,wind_speed_10m,weather_code`.
   - Map `weather_code` to normalized condition tags (`CLEAR`, `PARTLY_CLOUDY`, `CLOUDY`, `RAIN`, `STORM`, `WINDY`) alongside a human-readable summary so the frontend `WeatherMotionGraphic` can render the exact matching animated weather scene.
   - If offline, gracefully return a safe default `LiveWeatherDto`.

### 4.5 AI Crop Analyzer Service (`AiCropAnalyzerService.java`)
1. Accept the uploaded image, optional `cropHint`, requested `language` (`en`, `hi`, `bn`, `mr`, `ta`, `te`, `pa`), and the fetched `LiveWeatherDto`.
2. **Primary Mode (when `app.ai.gemini.api-key` is non-empty)**:
   - Call Gemini Vision API (`gemini-2.5-flash`) with `responseMimeType: "application/json"`.
   - Prompt the AI agronomist to inspect visual ripeness cues, determine the growth stage (1–5 scale mapped to *Seedling, Vegetative, Flowering, Ripening, Mature*), compare ideal harvest weather against `LiveWeatherDto` to produce `weatherMatchStatus` (`OPTIMAL_NOW`, `CAUTION_MONITOR`, `DELAY_HARVEST`) and `weatherMatchReason`, and write all human-readable fields in the farmer's requested regional language (while keeping enum values strictly in English uppercase).
3. **Fallback / Demo Mode (when `GEMINI_API_KEY` is blank or API fails)**:
   - Return a realistic agronomic analysis plus a real algorithmic weather comparison against `LiveWeatherDto`, with localized templates so the application works end-to-end immediately.

---

## 5. Frontend Specifications (React + Tailwind + Lenis + React Bits + Motion Graphics + i18n)

### 5.1 Design Aesthetic & Typography
- **Theme**: Modern Precision Agri-Tech — Deep Forest Slate (`#07140e`), Emerald Accent (`#10b981`), Harvest Gold (`#f59e0b`), and glassmorphic surfaces (`bg-white/5 border-white/10 backdrop-blur-xl`).
- **Typography**: Load `Plus Jakarta Sans`, `Space Grotesk`, and Google Noto Sans regional font fallbacks (`Noto Sans Devanagari`, `Noto Sans Bengali`, `Noto Sans Tamil`, `Noto Sans Telugu`, `Noto Sans Gurmukhi`) in `index.html`.

### 5.2 Smooth Scrolling with Lenis + GSAP Sync (`src/context/LenisProvider.jsx`)
- Install `lenis` and `gsap`.
- Initialize a global `Lenis` instance (`duration: 1.2`, `smoothWheel: true`, exponential easing) and synchronize it with `gsap.registerPlugin(ScrollTrigger)`:
  - Connect `lenis.on('scroll', ScrollTrigger.update)`
  - Drive Lenis via `gsap.ticker.add((time) => lenis.raf(time * 1000))` and `gsap.ticker.lagSmoothing(0)`.
  - Reset scroll position cleanly on route changes.

### 5.3 React Bits Components (`src/components/reactbits/`)
Implement clean, self-contained React Bits components:
1. **`Aurora.jsx`**: Animated emerald-and-gold organic aurora gradient canvas/mesh background for the Landing Page hero and Auth screens.
2. **`SplitText.jsx`**: Staggered entrance animation using **word-level splitting** so Indic script ligatures/matras in Hindi, Bengali, Tamil, Telugu, Marathi, and Punjabi never break.
3. **`SpotlightCard.jsx`**: Interactive cursor-tracking radial spotlight border/glow card used for Feature highlights, Weather comparison cards, and Harvest Timeline cards.
4. **`Magnet.jsx`**: Magnetic hover button wrapper for primary CTAs.
5. **`CountUp.jsx`**: Smooth animated number counter for Readiness Score, Live Temperature, Confidence Score, and KPI metrics.
6. **`AnimatedContent.jsx`**: Scroll-triggered reveal wrapper (fade + subtle upward slide).

### 5.4 Custom Motion Graphics Suite (`src/components/motion/`)
Build **6 self-contained, GPU-accelerated procedural motion graphics components** (SVG + Framer Motion + GSAP ScrollTrigger — zero external Lottie URL dependencies) that respect `useReducedMotion()`:

1. **`HeroAgriFieldMotion.jsx`** *(Landing Page Hero & Parallax Showcase)*:
   - A multi-layered animated vector motion graphic of a stylized smart farm horizon: gently swaying SVG crop stalks (staggered sine-wave motion), orbiting satellite/AI vision scan arcs, drifting luminous data/pollen particles, and floating glassmorphic telemetry callout pills (`"94% Ready"`, `"26°C Ideal"`, `"4 Days Left"`) that respond subtly to scroll parallax via GSAP `ScrollTrigger` / Framer Motion `useScroll`.
2. **`AiLaserScannerMotion.jsx`** *(Active during Crop Upload & AI Analysis)*:
   - Overlaid directly on top of the farmer's uploaded crop image while `POST /api/crops/analyze` is running.
   - Features an animated emerald glowing laser sweep line moving top-to-bottom, pulsing HUD corner targeting brackets, rotating SVG radar/reticle rings, subtle grid mesh overlay, and cycling localized telemetry status badges (*"Detecting crop species..." → "Measuring ripeness color index..." → "Matching live local weather..."*).
3. **`CropGrowthTimelineMotion.jsx`** *(Landing Page Interactive Showcase & Analysis Result Card)*:
   - An animated horizontal SVG motion graphic depicting the **5 Crop Lifecycle Stages** (*Seedling → Vegetative → Flowering → Ripening → Harvest Ready*).
   - Uses animated SVG `pathLength` line drawing to fill progress up to the detected `growthStage`, with custom animated vector icons for each stage (sprouting shoot, unfurling leaves, blooming bud, ripening ear/fruit, golden harvest glow).
   - Highlights the active stage with a pulsing radial beacon and displays the `estimatedDaysToHarvest` and `optimalSellingWindow` pill directly along the timeline.
4. **`WeatherMotionGraphic.jsx`** *(Live Weather Widget & Ideal Weather Cards)*:
   - Accepts a weather condition (`CLEAR`, `PARTLY_CLOUDY`, `CLOUDY`, `RAIN`, `STORM`, `WINDY`) and renders a crisp, looping procedural SVG motion graphic:
     - **Clear/Sunny**: Rotating golden sun core with pulsing rays and warm ambient glow.
     - **Cloudy/Partly Cloudy**: Smoothly drifting layered translucent clouds over a peeking sun.
     - **Rain/Storm**: Drifting dark slate clouds with staggered falling SVG raindrop paths and occasional subtle lightning flash for storms.
     - **Windy**: Flowing animated SVG wind-stream curves (`strokeDashoffset` loop).
5. **`ReadinessRadialGaugeMotion.jsx`** *(Analysis Result Card)*:
   - A high-craft circular SVG motion gauge (`0–100%`) with animated `pathLength` gradient stroke (color shifts dynamically: Rose for `NOT_READY`, Amber for `ALMOST_READY`/`OVERRIPE`, Emerald for `READY_TO_HARVEST`), animated outer tick marks, glowing endpoint dot, and centered `CountUp` percentage.
6. **`PageTransitionMotion.jsx`** *(Route & View Transitions)*:
   - Wraps route pages in Framer Motion `AnimatePresence` with smooth opacity + subtle vertical slide transitions, plus `layoutId` spring transitions for active scan selection and language/tab indicators.

### 5.5 Regional Language Support (`src/i18n/` & `LanguageSwitcher.jsx`)
- Configure `i18next` + `react-i18next` with `localStorage` persistence (`agrovision_lang`).
- Provide complete, natural translations in 7 locale JSON files: `en.json`, `hi.json`, `bn.json`, `mr.json`, `ta.json`, `te.json`, `pa.json`.
- Build `LanguageSwitcher.jsx` in the `Navbar` showing native script names (`English`, `हिन्दी`, `বাংলা`, `मराठी`, `தமிழ்`, `తెలుగు`, `ਪੰਜਾਬੀ`). When logged in, changing language also calls `PATCH /api/auth/language`.

### 5.6 Pages & User Flows

1. **Landing Page (`/`)**:
   - Sticky translucent glassmorphic `Navbar` (Logo, Features, How It Works, `LanguageSwitcher`, Login, Sign Up / Dashboard).
   - **Hero Section**: `Aurora` background, `SplitText` headline, concise subcopy, `Magnet` CTA button, and the interactive `HeroAgriFieldMotion` graphic alongside it.
   - **3-Step How It Works Section**: `SpotlightCard` grid with scroll-triggered `AnimatedContent` reveals.
   - **Interactive Motion Showcase**: Live animated preview combining `ReadinessRadialGaugeMotion`, `WeatherMotionGraphic`, and `CropGrowthTimelineMotion` so visitors immediately experience the platform's visual richness.
   - **Footer**: Clean minimal footer.

2. **Authentication Pages (`/login` & `/register`)**:
   - Split-screen layout with `Aurora` + ambient `HeroAgriFieldMotion` on the left and validated auth form on the right.
   - Registration includes Full Name, Email, Password, Farm Location, and Preferred Language selector.

3. **Farmer Dashboard (`/dashboard` — Protected Route)**:
   - **Top Bar**: Localized greeting, farm location badge, quick KPI stats (`Total Scans`, `Ready to Harvest`, `Upcoming Harvests` using `CountUp`), and Logout button.
   - **Live Local Weather Widget (`LiveWeatherWidget.jsx`)**:
     - Features the live `WeatherMotionGraphic`, real-time temperature (`CountUp`), humidity, wind speed, rainfall, **"Use My GPS Location"** button, and city search input.
   - **Crop Uploader Panel (`CropUploader.jsx`)**:
     - Drag-and-drop zone + file picker + optional "Crop Name (Optional)" input.
     - Displays `AiLaserScannerMotion` directly over the uploaded image preview while analyzing.
   - **AI Analysis Result Panel (`AnalysisResultCard.jsx`)**:
     - **Header & Gauge**: Localized status badge + `ReadinessRadialGaugeMotion` (`0–100%`) + Crop Name & Growth Stage.
     - **Animated Harvest Lifecycle**: `CropGrowthTimelineMotion` visually mapping current stage → full maturity → optimal selling window.
     - **Live vs. Ideal Weather Match (`SpotlightCard`)**: Side-by-side comparison using `WeatherMotionGraphic` for both current farm weather and ideal harvest weather, plus the verdict pill (`OPTIMAL_NOW`, `CAUTION_MONITOR`, `DELAY_HARVEST`) and localized reason.
     - **Exact Suitable Weather Conditions & Selling/Storage Tips (`SpotlightCard`)**: Ideal temperature, humidity, best time of day, weather advice, and post-harvest selling/storage tips.
   - **Scan History Section (`ScanHistoryGrid.jsx`)**:
     - Staggered motion grid of past scans with thumbnail image, crop name, status badge, weather match badge, date, click-to-view full report, and delete button.

---

## 6. Autonomous Execution Phases

Follow these phases in order:

### Phase 1: Workspace & Database Setup
1. Create the `agrovision-ai/` directory structure (`database/`, `backend/`, `frontend/`).
2. Write `database/schema.sql` with `utf8mb4` support for regional Indian scripts.

### Phase 2: Build Spring Boot Backend
1. Initialize `backend/pom.xml` and `application.properties`.
2. Implement JPA Entities (`Farmer`, `CropScan`) and Repositories.
3. Implement JWT Security (`JwtUtil`, `JwtAuthFilter`, `CustomUserDetailsService`, `SecurityConfig`, `CorsConfig`, `WebMvcConfig`).
4. Implement `FileStorageService`, `AuthService`, `WeatherService` (OpenWeatherMap + Open-Meteo zero-key fallback with normalized condition codes), `AiCropAnalyzerService` (Gemini Vision API with multi-language prompt + live weather comparison + fallback), and `CropScanService`.
5. Implement `AuthController`, `WeatherController`, `CropScanController`, and `GlobalExceptionHandler`.
6. Run `mvn clean compile` inside `backend/` to verify zero compilation errors.

### Phase 3: Build React Frontend with Lenis, React Bits, Motion Graphics & i18n
1. Initialize Vite React app in `frontend/` and install dependencies:
   `npm install react-router-dom axios lucide-react lenis framer-motion gsap i18next react-i18next`
   plus Tailwind CSS (`tailwindcss`, `postcss`, `autoprefixer`).
2. Set up `src/i18n/i18n.js` and all 7 translation JSON files (`en`, `hi`, `bn`, `mr`, `ta`, `te`, `pa`).
3. Implement `LenisProvider.jsx` (synced with GSAP `ScrollTrigger`) and all React Bits components (`Aurora`, `SplitText` with Indic-safe word splitting, `SpotlightCard`, `Magnet`, `CountUp`, `AnimatedContent`).
4. Implement all 6 self-contained Motion Graphics components in `src/components/motion/`:
   - `HeroAgriFieldMotion.jsx`
   - `AiLaserScannerMotion.jsx`
   - `CropGrowthTimelineMotion.jsx`
   - `WeatherMotionGraphic.jsx`
   - `ReadinessRadialGaugeMotion.jsx`
   - `PageTransitionMotion.jsx`
5. Implement `api.js` (Axios instance with JWT interceptor and `401` auto-logout handler) and `AuthContext.jsx`.
6. Build `Navbar`, `LanguageSwitcher`, `LiveWeatherWidget`, `ProtectedRoute`, `LandingPage`, `LoginPage`, `RegisterPage`, `DashboardPage`, `CropUploader`, `AnalysisResultCard`, and `ScanHistoryGrid`.
7. Run `npm run build` inside `frontend/` to verify zero build or import errors.

### Phase 4: Documentation & Final Verification
1. Create `README.md` at the project root containing:
   - MySQL setup command (`mysql -u root -p < database/schema.sql`).
   - Optional environment variables: `DB_PASSWORD`, `GEMINI_API_KEY`, and `OPENWEATHER_API_KEY` (noting that Open-Meteo live weather and demo AI fallback work automatically even without keys).
   - Exact commands to start the backend (`cd backend && mvn spring-boot:run`) and frontend (`cd frontend && npm run dev`).
2. Confirm both servers start cleanly and verify end-to-end registration, language switching, live weather motion graphics, AI laser scanning overlay, crop lifecycle timeline animation, and full report generation.
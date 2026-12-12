# AgroVision AI - Full-Stack Application

## Project Overview

AgroVision AI is a full-stack web application designed for farmers to determine crop harvest readiness using AI image analysis, live local weather matching, regional language accessibility, and rich interactive motion graphics.

## Tech Stack

### Frontend
- React 18+ (Vite)
- Tailwind CSS
- React Router DOM
- Axios
- Lucide React
- **Lenis** (smooth inertia scrolling)
- **GSAP** (with ScrollTrigger)
- **Framer Motion**
- **i18next** (with react-i18next)

### Backend
- Java 17+
- Spring Boot 3.3+
- Spring Web
- Spring Data JPA
- Spring Security (JWT)
- Validation
- Lombok

### Database
- MySQL 8.0+

### AI Vision Integration
- Google Gemini Vision API (`gemini-2.5-flash` via Spring `RestClient`)
- Automatic deterministic fallback/demo analyzer if `GEMINI_API_KEY` is not configured

### Live Weather Integration
- OpenWeatherMap API (when `OPENWEATHER_API_KEY` is configured)
- **Free zero-key Open-Meteo API fallback** (Geocoding + Forecast APIs)
- So live local weather works immediately out of the box

## Directory Layout

```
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

## Prerequisites

- Java 17 or higher
- Maven 3.8+
- Node.js 18+ and npm
- MySQL 8.0+

## Setup Instructions

### 1. Database Setup

Run the MySQL schema script:

```bash
mysql -u root -p < database/schema.sql
```

This creates the `agrovision_db` database with `utf8mb4` character set support for Indian regional scripts.

### 2. Environment Variables

Create the backend environment configuration:

```properties
# Backend (backend/src/main/resources/application.properties)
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

**Note**: Open-Meteo free zero-key fallback works automatically even without `OPENWEATHER_API_KEY`. Gemini API key is optional - the app works with a realistic demo analyzer fallback.

### 3. Start the Backend

```bash
cd backend
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

### 4. Start the Frontend

```bash
cd frontend
npm run dev
```

The frontend will start on `http://localhost:5173` (or available port)

## API Endpoints

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Register a new farmer |
| POST | `/api/auth/login` | Public | Login farmer |
| GET | `/api/auth/me` | Bearer JWT | Get current farmer profile |
| PATCH | `/api/auth/language` | Bearer JWT | Update preferred language |

### Weather
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/weather/current` | Bearer JWT | Fetch live local weather |

### Crop Analysis
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/crops/analyze` | Bearer JWT | Analyze crop image |
| GET | `/api/crops/history` | Bearer JWT | Get scan history |
| GET | `/api/crops/{id}` | Bearer JWT | Get single scan report |
| DELETE | `/api/crops/{id}` | Bearer JWT | Delete scan |

## Features

### 1. Farmer Authentication
- Secure Sign Up, Login, and Logout using JWT (JSON Web Tokens) and BCrypt password hashing
- Stores farmer's `farmLocation` and `preferredLanguage`

### 2. Crop Image Upload
- Drag-and-drop or camera/file upload with instant image preview
- File validation (JPEG, PNG, WEBP up to 10MB)
- Optional GPS/city location override

### 3. AI Crop Analysis Engine
- Crop Identification: Name of the detected crop and current growth stage
- Harvest Readiness Status: `READY_TO_HARVEST`, `ALMOST_READY`, `NOT_READY`, or `OVERRIPE` with 0-100% readiness score
- Exact Suitable Weather Conditions for Harvesting
- Approximate Harvest & Selling Period with post-harvest tips

### 4. Live Local Weather & Harvest Suitability Match
- Fetches real-time weather for farmer's farm location or browser GPS coordinates
- Compares Current Live Weather vs. Ideal Harvest Weather
- Outputs verdict badge: `OPTIMAL_NOW`, `CAUTION_MONITOR`, or `DELAY_HARVEST`

### 5. Regional Indian Language Support (i18n)
- Language switcher supporting English, Hindi, Bengali, Marathi, Tamil, Telugu, and Punjabi
- All UI labels, navigation, buttons, and status badges translated using `react-i18next`
- Language code passed to Spring Boot backend for localized AI reports

### 6. Farmer Dashboard & Scan History
- View all previous crop scans
- Inspect detailed reports
- Delete old scans

### 7. Smooth Animations & Motion Graphics
- Smooth inertia scrolling via **Lenis** synchronized with **GSAP ScrollTrigger**
- Interactive UI primitives using **React Bits**
- Custom procedural **Motion Graphics** (animated SVG crop growth lifecycle, AI HUD laser scanner overlay, reactive animated weather graphics, radial readiness gauge, and parallax hero visuals)
- Full `prefers-reduced-motion` accessibility support

## Frontend Build Verification

The frontend has been built successfully with `npm run build`, producing:
- `dist/index.html` - HTML page
- `dist/assets/` - All CSS and JavaScript chunks

## Backend Build Verification

The backend has been compiled successfully with `mvn clean compile`, producing 25 compiled source files with only minor builder warnings (no errors).

## Vercel Deployment (All-in-One Option B)

This repository includes Vercel Node.js serverless API routes under `api/` (`api/auth/*`, `api/weather/current`, `api/crops/*`, `api/health`) alongside the Vite React frontend and `vercel.json`.

1. Push the repository to GitHub (`.env` is gitignored).
2. Import the project in **Vercel** and set **Root Directory** to `agrovision-ai`.
3. Add the following **Environment Variables** in Vercel Project Settings (using a cloud MySQL database such as Aiven, Railway, TiDB Cloud, or PlanetScale):
   - `DATABASE_URL` (e.g. `mysql://user:password@host:port/agrovision_db?ssl={"rejectUnauthorized":true}`) **or** `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`, `MYSQL_SSL=true`
   - `JWT_SECRET` (minimum 32 random characters)
   - *(Optional)* `GEMINI_API_KEY`
   - *(Optional)* `OPENWEATHER_API_KEY`
4. Deploy — Vercel will install both root API and `frontend` dependencies, build `frontend/dist`, and serve `/api/*` serverless functions alongside the React SPA.

## Render Deployment (Recommended All-in-One Blueprint)

The repository includes a root [`render.yaml`](../render.yaml), an Express production server ([`server.js`](./server.js)), and dual **PostgreSQL + MySQL** support in [`api/_lib/db.js`](./api/_lib/db.js).

### Option 1: One-Click Blueprint (`render.yaml`)
1. Push the updated repository to GitHub.
2. In the **Render Dashboard**, click **New + -> Blueprint** and select this repository.
3. Render will automatically provision:
   - **PostgreSQL** (`agrovision-db`) and inject `DATABASE_URL`
   - **Web Service** (`agrovision-ai`, Root Directory `agrovision-ai`, Build Command `npm run render-build`, Start Command `npm start`, Health Check `/api/health`)
   - Auto-generated `JWT_SECRET`
4. *(Optional)* In the Web Service's **Environment** tab, add `GEMINI_API_KEY` and/or `OPENWEATHER_API_KEY` (leave blank to use built-in MobileNet + Open-Meteo).

### Option 2: Manual Render Web Service
- **Root Directory**: `agrovision-ai`
- **Runtime**: `Node`
- **Build Command**: `npm run render-build`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`
- **Environment Variables**: `DATABASE_URL` (Render PostgreSQL connection string or external MySQL URI), `JWT_SECRET` (32+ random characters).

## License

This project is licensed under the MIT License.

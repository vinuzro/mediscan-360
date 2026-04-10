# MediScan 360 — Hospital Facility Inspection Platform

> A full-stack 360° facility inspection system — Java Spring Boot + C# microservice backend, React web frontend, REST APIs, JWT auth, Docker, CI/CD.

---

## 🚀 Quick Start (Standalone Demo — No Backend Needed)

Just open this file in any browser:
```
frontend/public/index.html
```
Login with:
| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `admin123` |
| Doctor | `doctor` | `doctor123` |
| Technician | `technician` | `tech123` |

**Features you can demo immediately:**
- ✅ Real interactive 360° panoramic viewer (Pannellum.js)
- ✅ Color-coded hotspot markers on panorama (green/amber/red)
- ✅ Click any hotspot → side panel with details + annotations
- ✅ Double-click panorama → C# AI analysis simulation → drop new hotspot
- ✅ Dashboard with stats, alerts, visit log
- ✅ Role-based UI (Admin sees Admin panel, Technician is restricted)

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────┐
│                    CLIENT LAYER                      │
│  React Web App (port 3000)  │  React Native Mobile   │
└──────────────┬──────────────┴───────────┬───────────┘
               │ REST API                 │ REST API
               ▼                          ▼
┌──────────────────────────┐  ┌──────────────────────────┐
│  Java Spring Boot API    │  │  C# .NET 8 Microservice  │
│  (port 8080)             │  │  (port 8081)             │
│  • Auth (JWT)            │  │  • Hotspot image analysis│
│  • Rooms CRUD            │  │  • AI equipment detection│
│  • Hotspots CRUD         │  │  • Metadata extraction   │
│  • Annotations           │  └──────────────────────────┘
│  • Zone Visit Tracking   │
└──────────┬───────────────┘
           │
    ┌──────┴──────┐
    ▼             ▼
PostgreSQL      Redis
(data)          (cache)
```

---

## 📦 Full Stack Setup

### Prerequisites
- Java 17+, Maven 3.8+
- .NET 8 SDK
- Node.js 20+
- Docker & Docker Compose
- PostgreSQL 15

### Option 1: Docker Compose (Recommended)
```bash
docker-compose up --build
```
Access: http://localhost:3000

### Option 2: Manual

**PostgreSQL**
```sql
CREATE DATABASE mediscan360;
```

**Java Backend**
```bash
cd backend-java
mvn spring-boot:run
# Runs on http://localhost:8080
# Swagger: http://localhost:8080/swagger-ui.html
```

**C# Microservice**
```bash
cd backend-csharp
dotnet run
# Runs on http://localhost:8081
```

**React Frontend**
```bash
cd frontend
npm install
npm start
# Runs on http://localhost:3000
```

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login → JWT token |
| POST | `/api/auth/register` | Register user |
| GET | `/api/auth/me` | Current user info |

### Rooms
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/rooms` | All active rooms |
| GET | `/api/rooms/{id}` | Room by ID |
| POST | `/api/rooms` | Create room (Admin) |
| PUT | `/api/rooms/{id}` | Update room (Admin) |
| DELETE | `/api/rooms/{id}` | Soft-delete room (Admin) |

### Hotspots
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/hotspots/room/{roomId}` | Hotspots for room |
| POST | `/api/hotspots` | Create hotspot |
| PUT | `/api/hotspots/{id}` | Update hotspot |
| DELETE | `/api/hotspots/{id}` | Delete hotspot |
| GET | `/api/hotspots/critical` | All critical hotspots |

### Annotations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/annotations/hotspot/{id}` | Annotations for hotspot |
| POST | `/api/annotations` | Add annotation |
| PUT | `/api/annotations/{id}/resolve` | Resolve annotation |
| GET | `/api/annotations/unresolved` | All unresolved |

### Visits
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/visits/log` | Log zone visit |
| GET | `/api/visits/stats/me` | My visit stats |

### C# Processor (port 8081)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/hotspotprocessor/analyze` | AI hotspot analysis |
| POST | `/api/hotspotprocessor/metadata` | Image metadata |
| GET | `/api/hotspotprocessor/health` | Health check |

---

## 🎯 8 Problems This System Solves

1. **Remote inspection** — Engineers inspect hazardous equipment virtually before physical entry
2. **Maintenance tracking** — Every hotspot carries live maintenance status (OK / NEEDS_ATTENTION / CRITICAL)
3. **Knowledge transfer** — New staff train on real facility layouts without physical walkthroughs
4. **Annotation trail** — Doctors and technicians log notes directly on equipment in context
5. **Alert escalation** — Critical items surface on the dashboard for immediate action
6. **Zone compliance** — Visit log proves which staff inspected which zones and when
7. **Multi-role access** — Admins manage everything; Doctors see their department; Technicians handle equipment
8. **AI-assisted tagging** — C# microservice auto-detects equipment type from panorama region, reducing manual data entry

---

## 🧰 Tech Stack Summary

| Layer | Technology |
|-------|------------|
| Backend API | Java 17, Spring Boot 3.2, Spring Security |
| Auth | JWT (jjwt 0.11.5), BCrypt |
| Image Processor | C# .NET 8 Web API |
| Frontend | React 18, React Router v6 |
| 360° Viewer | Pannellum.js |
| Database | PostgreSQL 15 |
| Cache | Redis 7 |
| Containerization | Docker, Docker Compose |
| CI/CD | GitHub Actions |
| API Docs | Swagger / OpenAPI 3 |

---

## 📁 Project Structure

```
mediscan360/
├── backend-java/
│   ├── src/main/java/com/mediscan/
│   │   ├── controller/      # REST controllers
│   │   ├── model/           # JPA entities
│   │   ├── repository/      # Spring Data repos
│   │   ├── security/        # JWT filter + util
│   │   └── config/          # Security config
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml
├── backend-csharp/
│   ├── Controllers/         # API controllers
│   ├── Services/            # Business logic
│   └── MediScanProcessor.csproj
├── frontend/
│   ├── public/
│   │   └── index.html       # ← OPEN THIS FOR INSTANT DEMO
│   └── src/
│       ├── services/api.js  # Axios API layer
│       └── hooks/useAuth.js # Auth context
├── .github/workflows/
│   └── ci-cd.yml            # GitHub Actions pipeline
└── docker-compose.yml
```

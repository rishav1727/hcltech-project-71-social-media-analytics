# ContractCommand — AI Tracking & Documentation Index

**Classification:** UNCLASSIFIED  
**Current System Version:** 2.1.1 (Indian Rupee ₹ Localization)  
**Backend:** Python 3.11 / Django 5.x / Django REST Framework  
**Database:** Dual-Mode (SQLite dev / MySQL 8.0 prod)  
**Currency:** Indian Rupees (INR / ₹) with Crores (Cr) and Lakhs (L)  
**Frontend:** Monochromatic Black & White SPA + Three.js 3D Digital Twins  
**CI/CD:** GitLab CI (`.gitlab-ci.yml`) + Jenkins Declarative Pipeline (`Jenkinsfile`)  
**Containerization:** Docker (`Dockerfile`) + Docker Compose (`docker-compose.yml`)  

---

## 🧭 Documentation Navigator

This `ai/` folder is the centralized single source of truth for the entire development lifecycle, tracking every architectural decision, migration status, code change, session log, and verification milestone.

| Document | Path | Purpose | Status |
|----------|------|---------|--------|
| **Master TODO** | [`ai/TODO.md`](file:///c:/HCL%20Project/ai/TODO.md) | Exhaustive checklist of all completed items across Sessions 1, 2, 3, 4 & 5 | ✅ 100% Up to date |
| **Progress Tracker** | [`ai/PROGRESS_TRACKER.md`](file:///c:/HCL%20Project/ai/PROGRESS_TRACKER.md) | High-level progress bars and component breakdown (Phases 1 through 7) | ✅ Phase 7 Complete |
| **Changelog** | [`ai/CHANGELOG.md`](file:///c:/HCL%20Project/ai/CHANGELOG.md) | Chronological release notes (`v1.0.0`, `v2.0.0`, `v2.1.0`, `v2.1.1`) | ✅ v2.1.1 Documented |
| **System Architecture** | [`ai/architecture/SYSTEM_ARCHITECTURE.md`](file:///c:/HCL%20Project/ai/architecture/SYSTEM_ARCHITECTURE.md) | System diagrams, data layer models, tech stack, and WebGL pipeline | ✅ Fully Updated |
| **Migration Status** | [`ai/migration/MIGRATION_STATUS.md`](file:///c:/HCL%20Project/ai/migration/MIGRATION_STATUS.md) | Node.js to Django/MySQL mapping, file conversions, and test outcomes | ✅ Fully Migrated |
| **Master Project Plan** | [`ai/plans/PROJECT_PLAN.md`](file:///c:/HCL%20Project/ai/plans/PROJECT_PLAN.md) | Full breakdown of all 7 phases, design decisions, and success metrics | ✅ All 7 Phases Done |
| **Session Audit Log** | [`ai/sessions/SESSION_LOG.md`](file:///c:/HCL%20Project/ai/sessions/SESSION_LOG.md) | Granular audit record of each AI pair-programming session with timestamps | ✅ Sessions 1-4 Logged |

---

## 🗂️ Folder Structure

```
ai/
├── README.md                          # Central documentation index (this file)
├── TODO.md                            # Comprehensive project tasks & completion status
├── PROGRESS_TRACKER.md                # Phase-by-phase progress metrics
├── CHANGELOG.md                       # Release notes (v1.0.0, v2.0.0, v2.1.0)
│
├── architecture/
│   └── SYSTEM_ARCHITECTURE.md        # System architecture, schemas, and diagrams
│
├── migration/
│   └── MIGRATION_STATUS.md           # Node.js → Django / MySQL migration audit
│
├── plans/
│   └── PROJECT_PLAN.md               # Master 7-phase development roadmap
│
└── sessions/
    └── SESSION_LOG.md                # Step-by-step session logs & test verifications
```

---

## 📊 Summary of Phases Completed

### 🟢 Phase 1: Foundation (Node.js & SQLite MVP)
- Initial database schemas, JWT authentication, and baseline defense seed data.

### 🟢 Phase 2: REST API Development
- Full CRUD viewsets for Contracts, Vendors, Invoices, Procurement, and Dashboard.

### 🟢 Phase 3: Frontend Single Page Application
- Pure vanilla JS SPA architecture with client-side hash routing (`#dashboard`, `#contracts`, `#vendors`, `#invoices`, `#procurement`).

### 🟢 Phase 4: Polish & Data Visualizations
- Chart.js integration, micro-animations, toast notifications, and modal forms.

### 🟢 Phase 5: Python / Django & MySQL Migration
- Converted entire backend to Django 5.x and Django REST Framework.
- Dual-engine database support (automatic SQLite dev mode, switchable to MySQL 8.0 via `.env`).
- Custom `User` model with UUID primary keys and 5 DoD role tiers (`Admin`, `Contract Officer`, `Finance Officer`, `Procurement Officer`, `Viewer`).
- Automated Django integration test suite in `apps.core.tests` passing 100% (9/9 tests).

### 🟢 Phase 6: Enterprise CI/CD Pipelines
- GitLab CI pipeline (`.gitlab-ci.yml`) with lint, test, docker build, and deployment stages.
- Jenkins declarative pipeline (`Jenkinsfile`) with automated testing and container deployment.
- Multi-stage production `Dockerfile` and `docker-compose.yml` for Django + MySQL 8.0.

### 🟢 Phase 7: Instant Logout Fix, Black & White UI & 3D Digital Twin Engine
- **Instant Logout:** Resolved logout refresh issue; immediate transition to `#login-screen`.
- **Black & White UI/UX:** Complete high-contrast monochromatic cyber-command overhaul (`#000000` deep jet black, `#0c0c0c` stealth panels, `#ffffff` glowing accents).
- **Tactical 3D Digital Twins:** Interactive Three.js WebGL visualizer (`public/js/digital_twin_3d.js`) rendering 4 defense assets:
  1. *AN/TPS-80 G/ATOR Mobile Radar System* (rotating antenna, AESA face, stabilizers)
  2. *F-35 Block 4 Stealth Strike Fighter* (fuselage, delta wings, twin rudders)
  3. *DDG-51 Flight III Guided Missile Destroyer* (Aegis superstructure, SPY-6 mast, deck gun)
  4. *WGS-11+ SATCOM Ground Array* (tripod mount, rotating dish, feed horn)
- **Interactive Controls:** 360° mouse drag orbit, zoom, auto-rotation, wireframe matrix toggle, and live telemetry.
- **Audio & Export Features:** Synthesized zero-asset Web Audio API clicks/tones and client-side CSV table exports.

---

## ⚡ Quick Operational Commands

### 1. Run Migrations
```bash
.\venv\Scripts\python.exe backend/manage.py migrate
```

### 2. Populate Defense Data
```bash
.\venv\Scripts\python.exe backend/manage.py seed_data --force
```

### 3. Run Automated Tests
```bash
.\venv\Scripts\python.exe backend/manage.py test apps.core
```

### 4. Start Live Server
```bash
.\venv\Scripts\python.exe backend/manage.py runserver 127.0.0.1:8000
```

### 5. Access Live Application
Open browser at: **`http://127.0.0.1:8000/`**  
Demo Credentials:
- **Admin:** `admin` / `admin123`
- **Contract Officer:** `contract_officer` / `officer123`
- **Finance Officer:** `finance_officer` / `finance123`
- **Procurement Officer:** `procurement_officer` / `procure123`
- **Auditor / Viewer:** `viewer` / `viewer123`

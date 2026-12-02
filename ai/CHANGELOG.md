# ContractCommand — Changelog

All notable changes to this project will be documented in this file.

---

## [2.1.1] — 2026-10-20 (Indian Rupee Currency Localization)

### Added & Changed
- ✅ **Indian Rupee (INR / ₹) Formatting**: Converted all currency output across the application to Indian Rupees using `en-IN` formatting (`Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })`).
- ✅ **Crores (Cr) & Lakhs (L) Short Formats**: Enhanced `Utils.formatCurrencyShort()` to automatically abbreviate large numbers into Crores (`₹XX.X Cr`), Lakhs (`₹X.X L`), and Thousands (`₹XK`).
- ✅ **Dashboard Trajectory Chart**: Updated line chart and Y-axis ticks to `Obligated (₹ Crores)` with clean Rupee increments.
- ✅ **Modal Form Labels**: Updated input placeholders and form labels in Contracts, Invoices, and Procurement to `(₹)`.
- ✅ **3D Digital Twin Hardware Telemetry**: Converted hardware contract obligation values to Indian Rupees (e.g., `₹45,75,00,000`).

---

## [2.1.0] — 2026-10-20 (Instant Logout Fix, Stealth B&W Theme & 3D Digital Twin Engine)

### Fixed
- ✅ **Instant Logout Redirect**: Resolved issue where clicking logout only displayed a notification and left the page on the previous view until manually refreshed. Fixed by assigning `window.App = App`, resetting `window.location.hash = ''`, hiding `#app-shell`, and immediately displaying `#login-screen`.

### Added — UI/UX Overhaul & 3D Models
- ✅ **Black & White High-Contrast Tactical Theme**: Completely redesigned `public/css/styles.css` with a high-contrast monochromatic cyber-command aesthetic: jet black (`#000000`), stealth card surfaces (`#0c0c0c`), pure white borders/accents (`#ffffff`), glowing monochrome state indicators, and high-contrast buttons and badges.
- ✅ **Tactical 3D Digital Twin Visualizer (`public/js/digital_twin_3d.js`)**: Interactive Three.js WebGL 3D model engine rendering four defense hardware assets:
  1. *AN/TPS-80 G/ATOR Mobile Radar System* (rotating radar array, phased antenna, outriggers)
  2. *F-35 Block 4 Stealth Strike Fighter* (fuselage, delta wings, twin canted rudders)
  3. *DDG-51 Flight III Guided Missile Destroyer* (chiseled bow, Aegis superstructure, SPY-6 radar mast, 5-inch deck gun, VLS cells)
  4. *WGS-11+ SATCOM Ground Terminal* (support tripod, revolving parabolic antenna, feed horn)
- ✅ **3D HUD & Controls**: Interactive 360° mouse drag orbit, zoom, auto-rotation toggle, camera reset, and wireframe toggle. Subsystem telemetry inspector displaying real-time operational status, frequency bands, and contract value.
- ✅ **Dashboard 3D Hardware Banner & Monochrome Charts**: Integrated 1-click 3D quick launch banner and updated Chart.js trajectory lines and status doughnut charts to monochromatic grayscale styling.
- ✅ **Tactical Web Audio Synthesizer**: Zero-dependency Web Audio API synthesizer providing subtle military feedback clicks and success chimes, with header mute toggle.
- ✅ **CSV Export Capabilities**: Added client-side CSV table export in `public/js/utils.js`.

---

## [2.0.0] — 2026-10-20 (Django/MySQL & Enterprise CI/CD Migration — Completed)

### Added — Python/Django Backend
- ✅ Django 5.x project scaffolded under `backend/` with modular app architecture (`accounts`, `contracts`, `vendors`, `invoices`, `procurement`, `dashboard`, `core`)
- ✅ Dual-mode database layer in `settings.py`: SQLite for local lightweight development with automatic fallback, and native MySQL 8.0 support with strict trans tables and utf8mb4 encoding
- ✅ Custom `User` model inheriting `AbstractUser` with UUID primary key, defense role classifications, and department fields
- ✅ Django ORM models mirroring all 8 tables with proper indexing, cascading rules, and UUID primary keys
- ✅ JWT Authentication using `djangorestframework-simplejwt` preserving the `userId` claim contract
- ✅ Role-Based Access Control (RBAC) permissions matrix covering Admin, Contract Officer, Finance Officer, Procurement Officer, and Viewer
- ✅ Complete REST API endpoints for Contracts, Vendors, Invoices, Procurement Plans, and Dashboard aggregations
- ✅ Custom Django management command `python manage.py seed_data` populating realistic defense procurement data (5 DoD users, 8 vendors, 12 contracts, 12 invoices, 6 procurement plans, 6 CPARS evaluations)
- ✅ Comprehensive automated test suite in `apps.core.tests` with 9 integration test cases (100% pass rate)

### Added — Frontend SPA Implementation
- ✅ Built complete frontend JavaScript architecture under `public/js/`:
  - `api.js`: REST API client with JWT storage, automatic authorization header injection, and session expiration handling
  - `dashboard.js`: Interactive KPI metrics, Chart.js trends, top defense contractors, and real-time audit feed
  - `contracts.js`: Lifecycle management, search/filters, contract creation modal, detail inspection modal, and deletion
  - `vendors.js`: Contractor registry, CAGE/DUNS verifications, CPARS 5-factor performance assessment modal
  - `invoices.js`: Invoice tracking, Prompt Payment Act certification, and ACH electronic disbursement processing
  - `procurement.js`: Multi-year acquisition forecasts, budget allocation bars, and authorization workflows
  - `app.js`: Application shell controller, hash router, and login state manager
- ✅ Added quick demo role fill buttons to `public/index.html` for instant login testing

### Added — DevOps & CI/CD Pipelines
- ✅ GitLab CI pipeline configuration (`.gitlab-ci.yml`) with lint, test, docker build, and staging/production deploy stages
- ✅ Jenkins pipeline (`Jenkinsfile`) with declarative stages for automated test execution, Docker packaging, and DoD cluster deployment
- ✅ Multi-stage `Dockerfile` with Python 3.11, Gunicorn WSGI server, and MySQL client libraries
- ✅ `docker-compose.yml` orchestrating Django backend with MySQL 8.0 database, volume persistence, and service health checks

---

## [1.0.0] — 2026-10-20 (Node.js MVP — Completed)

### Added — Phase 1: Foundation
- ✅ npm project initialized with Express.js backend
- ✅ SQLite database via `better-sqlite3` / `sql.js`
- ✅ 8 database tables: users, contracts, vendors, invoices, procurement_plans, payments, evaluations, audit_logs
- ✅ Database seed script with realistic defense procurement data
- ✅ JWT authentication with bcrypt password hashing
- ✅ Role-based access control (Admin, Contract Officer, Finance Officer, Procurement Officer, Viewer)

### Added — Phase 2: Backend API
- ✅ Contract Management API — full CRUD, lifecycle states, filtering, statistics, search
- ✅ Vendor Management API — full CRUD, evaluations, performance scoring, classification
- ✅ Invoice & Payment API — full CRUD, approval workflow, payment processing, financial summaries
- ✅ Procurement Planning API — full CRUD, budget tracking, approval workflow, fiscal year filtering
- ✅ Dashboard & Reports API — aggregated stats, timeline, financial overview, activity feed
- ✅ Audit Trail — automatic logging middleware, filtered retrieval

### Added — Phase 3 & 4: Frontend & Polish
- ✅ Design system with CSS custom properties, dark military-grade theme
- ✅ Hash-based SPA routing with sidebar navigation
- ✅ Responsive layout with micro-animations

# ContractCommand — Project Plan

## 🎯 Project Overview

**Project Name:** ContractCommand  
**Domain:** Defense Contract & Procurement Management  
**Type:** Full-Stack Web Application (SPA + REST API)  
**Timeline:** Single-phase MVP delivery  

---

## Phase 1: Foundation (Core Infrastructure)

### Task 1.1 — Project Setup
- [x] Initialize npm project
- [x] Install backend dependencies (express, better-sqlite3, bcryptjs, jsonwebtoken, uuid, cors)
- [x] Install dev dependencies (nodemon, concurrently)
- [x] Create directory structure

### Task 1.2 — Database Layer
- [x] Create SQLite database configuration
- [x] Define all table schemas (users, contracts, vendors, invoices, procurement_plans, payments, evaluations, audit_logs)
- [x] Create database indexes
- [x] Build seed data script with realistic defense procurement data

### Task 1.3 — Authentication System
- [x] JWT token generation & validation middleware
- [x] User registration & login endpoints
- [x] Role-based access control (RBAC) middleware
- [x] Password hashing with bcrypt

---

## Phase 2: Backend API Development

### Task 2.1 — Contract Management API
- [x] CRUD endpoints for contracts
- [x] Contract lifecycle state management
- [x] Filtering by status, vendor, type, priority
- [x] Statistics endpoint for dashboard
- [x] Search by contract number / title

### Task 2.2 — Vendor Management API
- [x] CRUD endpoints for vendors
- [x] Vendor evaluation submission
- [x] Evaluation history retrieval
- [x] Classification & status filtering
- [x] Performance scoring system

### Task 2.3 — Invoice & Payment API
- [x] CRUD endpoints for invoices
- [x] Invoice approval workflow
- [x] Payment processing
- [x] Financial summary aggregation
- [x] Status-based filtering

### Task 2.4 — Procurement Planning API
- [x] CRUD endpoints for procurement plans
- [x] Budget allocation tracking
- [x] Approval workflow
- [x] Fiscal year filtering

### Task 2.5 — Dashboard & Reports API
- [x] Aggregated statistics endpoint
- [x] Contract timeline data
- [x] Financial overview data
- [x] Recent activity feed

### Task 2.6 — Audit Trail
- [x] Automatic audit logging middleware
- [x] Audit log retrieval with filtering

---

## Phase 3: Frontend Development

### Task 3.1 — Design System
- [x] CSS custom properties (color palette, typography, spacing)
- [x] Dark theme with military-grade aesthetics
- [x] Component styles (cards, tables, forms, buttons, badges)
- [x] Responsive layout system
- [x] Micro-animations and transitions

### Task 3.2 — SPA Shell & Navigation
- [x] Hash-based client-side routing
- [x] Sidebar navigation with module icons
- [x] Header with user info & notifications
- [x] Login/logout flow

### Task 3.3 — Dashboard Module
- [x] KPI stat cards (total contracts, active, total value, pending invoices)
- [x] Contract status distribution chart
- [x] Monthly spend trend chart
- [x] Recent activity feed
- [x] Quick action buttons

### Task 3.4 — Contracts Module
- [x] Contracts table with sorting & filtering
- [x] Create/edit contract modal form
- [x] Contract detail view
- [x] Status badge system
- [x] Lifecycle state transitions

### Task 3.5 — Vendors Module
- [x] Vendor directory with search
- [x] Vendor profile cards
- [x] Evaluation form & scoring
- [x] Performance history
- [x] Classification indicators

### Task 3.6 — Invoices Module
- [x] Invoice list with status filters
- [x] Create/edit invoice form
- [x] Approval workflow UI
- [x] Payment processing UI
- [x] Financial summaries

### Task 3.7 — Procurement Module
- [x] Procurement plan cards/list
- [x] Budget allocation visualization
- [x] Plan creation form
- [x] Approval workflow
- [x] Fiscal year navigation

---

## Phase 4: Polish & Integration

### Task 4.1 — UX Enhancements
- [x] Loading states & skeleton screens
- [x] Toast notifications
- [x] Confirmation dialogs
- [x] Empty states
- [x] Error handling UI

### Task 4.2 — Data Visualization
- [x] Chart.js integration
- [x] Dashboard analytics charts
- [x] Financial trend visualizations
- [x] Status distribution charts

---

## Phase 5: Python/Django & MySQL Migration (Complete)

### Task 5.1 — Virtual Environment & Django Scaffold
- [x] Python 3.11/3.13 virtual environment (`venv`)
- [x] Pinned dependencies (`requirements.txt`)
- [x] Dual-engine configuration (SQLite dev / MySQL 8.0 prod)
- [x] 7 Django apps created with proper app configurations

### Task 5.2 — ORM Models & Migrations
- [x] Custom `User` model with UUID primary key and defense role taxonomy
- [x] Contracts, Vendors, Invoices, Procurement, Payments, and Evaluation models
- [x] Database migrations created and applied cleanly across all apps
- [x] `seed_data` management command with realistic defense procurement data

### Task 5.3 — DRF REST Endpoints & RBAC
- [x] SimpleJWT authentication maintaining `userId` token claims
- [x] 5 DoD role-based permissions matrix
- [x] Full CRUD ViewSets with lifecycle filters and analytics endpoints
- [x] Automated Django test suite in `apps.core.tests` (9/9 passed, 100%)

---

## Phase 6: Enterprise CI/CD & DevOps (Complete)

### Task 6.1 — GitLab CI/CD Pipeline
- [x] `.gitlab-ci.yml` with 4 stages: lint, test, docker build, and deploy
- [x] Secret management and environment separation (staging / production)

### Task 6.2 — Jenkins Declarative Pipeline
- [x] `Jenkinsfile` with automated testing, Docker packaging, and deployment stages

### Task 6.3 — Docker Orchestration
- [x] Production `Dockerfile` with Python 3.11-slim, Gunicorn, and MySQL client
- [x] `docker-compose.yml` orchestrating Django app with MySQL 8.0 database

---

## Phase 7: Black & White Tactical UI/UX & 3D Digital Twin Engine (Complete)

### Task 7.1 — Instant Logout Bug Fix
- [x] Fixed issue where logout toast appeared without switching views
- [x] Cleared URL hash, hid `#app-shell`, exposed `window.App`, and rendered `#login-screen` instantly

### Task 7.2 — Monochromatic Black & White HUD Theme
- [x] Redesigned `public/css/styles.css` into high-contrast stealth cyber-command aesthetic
- [x] Deep jet black (`#000000`), stealth card panels (`#0c0c0c`), pure white luminous borders (`#ffffff`)
- [x] High-contrast inverted buttons and status badges

### Task 7.3 — Interactive 3D Digital Twin Visualizer
- [x] Three.js WebGL rendering engine (`public/js/digital_twin_3d.js`)
- [x] 4 defense hardware assets:
  - AN/TPS-80 G/ATOR Mobile Radar System
  - F-35 Block 4 Stealth Strike Fighter
  - DDG-51 Flight III Guided Missile Destroyer
  - WGS-11+ SATCOM Ground Terminal
- [x] Real-time 360° mouse drag orbit, zoom, auto-rotation, wireframe toggle, and camera reset
- [x] Live telemetry card showing frequency band, TRL status, and contract value

### Task 7.4 — Tactical Defense Features
- [x] Mission Control Dashboard 3D hardware telemetry banner
- [x] Zero-dependency Web Audio API synthesizer for tactical UI feedback
- [x] Client-side CSV data export for contracts and invoices

---

## Key Design Decisions

1. **Dual-Mode Database Architecture**: Instant SQLite dev execution out of the box, with zero-friction flip to enterprise MySQL 8.0 in production via `.env`.
2. **Stateless JWT with Standardized Claims**: Embedded `userId` claim ensures 100% interoperability across frontend controllers.
3. **Black & White High-Contrast HUD**: Designed to minimize eye strain in 24/7 defense command operation centers while maximizing critical status visibility.
4. **Three.js WebGL Digital Twins**: Interactive hardware telemetry inspection brings physical contract deliverables to life directly in the browser with zero external binary plugins.
5. **Zero-Asset Web Audio Synthesizer**: Uses standard browser oscillators for tactical UI feedback without requiring bulky external MP3/WAV files.

---

## Success Metrics

- ✅ All CRUD operations functional across Contracts, Vendors, Invoices, and Procurement
- ✅ Instant logout redirect with zero refresh
- ✅ 3D WebGL Digital Twin viewer renders 4 models with full 360° orbit and wireframe
- ✅ Automated Django test suite passing 100% (9/9 tests)
- ✅ Monochromatic Black & White design system consistently applied
- ✅ All changes continuously tracked in `ai/` folder


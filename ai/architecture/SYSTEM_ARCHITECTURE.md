# ContractCommand — System Architecture Document

## 🏗️ Defense Contract & Procurement Platform

**Version:** 2.1.0 (Django REST Framework + Three.js 3D Digital Twins + Black & White Tactical HUD)  
**Last Updated:** 2026-10-20  
**Classification:** UNCLASSIFIED  
**Operational Status:** ✅ 100% Complete & Live

---

## 1. Executive Summary

ContractCommand is a defense-grade full-stack web application designed for defense contract lifecycle management, multi-year procurement planning, vendor CPARS evaluations, Prompt Payment Act invoice processing, and interactive 3D hardware digital twin telemetry.

The platform provides end-to-end visibility into the procurement pipeline — from initial requisition and budget commitment through contract award, hardware delivery verification, and financial closeout.

---

## 2. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER (SPA)                     │
│  ┌───────────┐  ┌──────────┐  ┌───────────┐  ┌──────────────┐  │
│  │ Mission   │  │ Contract │  │  Defense  │  │   Invoice    │  │
│  │ Dashboard │  │ Lifecycle│  │  Vendors  │  │   & ACH      │  │
│  └───────────┘  └──────────┘  └───────────┘  └──────────────┘  │
│  ┌───────────┐  ┌──────────┐  ┌───────────┐  ┌──────────────┐  │
│  │Procurement│  │Tactical3D│  │  Tactical │  │ Audit Trail  │  │
│  │ Planning  │  │ Twins(GL)│  │   Audio   │  │   Module     │  │
│  └───────────┘  └──────────┘  └───────────┘  └──────────────┘  │
│  └───────────────────────────────────────────────────────────┘  │
│    Design System: Black & White Tactical Stealth HUD Theme       │
└────────────────────────┬────────────────────────────────────────┘
                         │ REST API / JSON (JWT Authenticated)
┌────────────────────────┴────────────────────────────────────────┐
│                    APPLICATION LAYER (Django 5.x)               │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │            Django REST Framework (Python 3.11/3.13)       │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌─────────────┐  │  │
│  │  │ Auth &   │ │ Contract │ │ Vendor   │ │ Invoice &   │  │  │
│  │  │ RBAC     │ │ ViewSet  │ │ ViewSet  │ │ Payment View│  │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └─────────────┘  │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌─────────────┐  │  │
│  │  │Procure-  │ │ Dashboard│ │ Core &   │ │ Audit Log   │  │  │
│  │  │ment View │ │ Aggreg.  │ │ Security │ │ Middleware  │  │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └─────────────┘  │  │
│  └───────────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────────┘
                         │ Django ORM / Connection Pooling
┌────────────────────────┴────────────────────────────────────────┐
│                      DATA LAYER (Dual-Mode)                     │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │    SQLite 3 (Development) / MySQL 8.0 (Production)      │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │    │
│  │  │Contracts │ │ Vendors  │ │ Invoices │ │Procure-  │   │    │
│  │  │(UUID PK) │ │(CAGE/DUN)│ │(PromptPay│ │ment Plans│   │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │    │
│  │  │ Users &  │ │  Audit   │ │ Payments │ │CPARS     │   │    │
│  │  │ Roles    │ │  Logs    │ │ (ACH/Wire│ │Evaluation│   │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Technology Stack

### Frontend Architecture
| Component | Technology | Purpose |
|-----------|------------|---------|
| Core Engine | Vanilla ES6+ SPA Architecture | Hash-based router (`#dashboard`, `#contracts`, `#3d-models`), state management |
| 3D Visualization | Three.js (WebGL r128) | Interactive 3D Digital Twin models (AN/TPS-80 Radar, F-35, Destroyer, SATCOM) |
| Audio FX | Web Audio API Synthesizer | Zero-dependency synthesized tactical sound effects and mute control |
| Aesthetics | Custom Monochromatic CSS | High-contrast Black & White cyber-command HUD (`#000000`, `#0c0c0c`, `#ffffff`) |
| Charts | Chart.js 3.9+ | Obligation trajectories and status doughnut visualizations (monochromatic) |
| Typography | Google Fonts (Inter, JetBrains Mono) | Modern defense-grade UI and telemetry typography |

### Backend Architecture
| Component | Technology | Purpose |
|-----------|------------|---------|
| Runtime | Python 3.11 / 3.13 | High-performance enterprise runtime |
| Framework | Django 5.x + Django REST Framework | REST API endpoints, serializers, viewsets, and SPA hosting |
| Database | Dual-Mode: SQLite (dev) / MySQL 8.0 (prod) | ACID compliance, UUID keys, foreign key constraints, indexes |
| Authentication | `djangorestframework-simplejwt` | Stateless JWT authentication maintaining `userId` claims |
| Security & RBAC | Django DRF Permission Classes | 5 DoD role tiers (Admin, Contract Officer, Finance, Procurement, Viewer) |
| Audit System | Custom Django Middleware & Model | Immutable audit trail capturing every database mutation |

### DevOps & CI/CD Pipelines
| Component | Technology | Purpose |
|-----------|------------|---------|
| Containerization | Docker Multi-Stage (`Dockerfile`) | Python 3.11-slim, Gunicorn WSGI server, MySQL client |
| Orchestration | Docker Compose (`docker-compose.yml`) | Multi-service orchestration (Django app + MySQL 8.0 container) |
| GitLab CI/CD | `.gitlab-ci.yml` | 4-stage automated pipeline: Lint, Test, Build Docker image, Deploy |
| Jenkins CI/CD | `Jenkinsfile` | Declarative pipeline for test execution, Docker packaging, and deployment |

---

## 4. Database Schema (ERD)

```
┌─────────────────┐       ┌──────────────────┐       ┌─────────────────┐
│     users        │       │    contracts      │       │    vendors       │
├─────────────────┤       ├──────────────────┤       ├─────────────────┤
│ id (PK)         │       │ id (PK)          │       │ id (PK)         │
│ username        │       │ contract_number  │       │ vendor_code     │
│ email           │◄──┐   │ title            │   ┌──►│ company_name    │
│ password_hash   │   │   │ description      │   │   │ contact_name    │
│ full_name       │   │   │ vendor_id (FK)───┼───┘   │ email           │
│ role            │   │   │ contract_type    │       │ phone           │
│ department      │   └───┼─assigned_to (FK) │       │ address         │
│ is_active       │       │ status           │       │ cage_code       │
│ created_at      │       │ value            │       │ duns_number     │
│ updated_at      │       │ start_date       │       │ classification  │
└─────────────────┘       │ end_date         │       │ status          │
                          │ priority         │       │ rating          │
┌─────────────────┐       │ classification   │       │ past_performance│
│ procurement_    │       │ funding_source   │       │ created_at      │
│ plans           │       │ created_at       │       │ updated_at      │
├─────────────────┤       │ updated_at       │       └─────────────────┘
│ id (PK)         │       └──────────────────┘
│ plan_number     │                                   ┌─────────────────┐
│ title           │       ┌──────────────────┐       │ vendor_          │
│ description     │       │    invoices       │       │ evaluations     │
│ fiscal_year     │       ├──────────────────┤       ├─────────────────┤
│ department      │       │ id (PK)          │       │ id (PK)         │
│ total_budget    │       │ invoice_number   │       │ vendor_id (FK)  │
│ allocated       │       │ contract_id (FK) │       │ contract_id(FK) │
│ status          │       │ vendor_id (FK)   │       │ evaluator_id    │
│ priority        │       │ amount           │       │ period          │
│ justification   │       │ tax_amount       │       │ technical_score │
│ approver_id(FK) │       │ total_amount     │       │ cost_score      │
│ approved_date   │       │ issue_date       │       │ schedule_score  │
│ created_at      │       │ due_date         │       │ quality_score   │
│ updated_at      │       │ paid_date        │       │ mgmt_score      │
└─────────────────┘       │ status           │       │ overall_score   │
                          │ payment_method   │       │ comments        │
┌─────────────────┐       │ reference_number │       │ recommendation  │
│  audit_logs     │       │ notes            │       │ created_at      │
├─────────────────┤       │ created_at       │       └─────────────────┘
│ id (PK)         │       │ updated_at       │
│ user_id (FK)    │       └──────────────────┘
│ action          │
│ entity_type     │       ┌──────────────────┐
│ entity_id       │       │   payments       │
│ old_value       │       ├──────────────────┤
│ new_value       │       │ id (PK)          │
│ ip_address      │       │ invoice_id (FK)  │
│ timestamp       │       │ amount           │
└─────────────────┘       │ payment_date     │
                          │ payment_method   │
                          │ reference_number │
                          │ status           │
                          │ processed_by(FK) │
                          │ notes            │
                          │ created_at       │
                          └──────────────────┘
```

---

## 5. API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/register` | Register new user |
| GET | `/api/auth/me` | Get current user profile |

### Contracts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/contracts` | List all contracts (with filters) |
| GET | `/api/contracts/:id` | Get contract details |
| POST | `/api/contracts` | Create new contract |
| PUT | `/api/contracts/:id` | Update contract |
| DELETE | `/api/contracts/:id` | Delete contract |
| GET | `/api/contracts/stats/summary` | Contract statistics |

### Vendors
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/vendors` | List all vendors |
| GET | `/api/vendors/:id` | Get vendor details |
| POST | `/api/vendors` | Create new vendor |
| PUT | `/api/vendors/:id` | Update vendor |
| DELETE | `/api/vendors/:id` | Delete vendor |
| POST | `/api/vendors/:id/evaluate` | Submit vendor evaluation |
| GET | `/api/vendors/:id/evaluations` | Get vendor evaluations |

### Invoices
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/invoices` | List all invoices |
| GET | `/api/invoices/:id` | Get invoice details |
| POST | `/api/invoices` | Create new invoice |
| PUT | `/api/invoices/:id` | Update invoice |
| PUT | `/api/invoices/:id/approve` | Approve invoice |
| PUT | `/api/invoices/:id/pay` | Process payment |

### Procurement Plans
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/procurement` | List procurement plans |
| GET | `/api/procurement/:id` | Get plan details |
| POST | `/api/procurement` | Create procurement plan |
| PUT | `/api/procurement/:id` | Update plan |
| PUT | `/api/procurement/:id/approve` | Approve plan |

### Reports & Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | Dashboard statistics |
| GET | `/api/dashboard/timeline` | Contract timeline data |
| GET | `/api/reports/contracts` | Contract reports |
| GET | `/api/reports/financial` | Financial reports |

### Audit
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/audit` | Get audit trail |

---

## 6. User Roles & Permissions

| Role | Contracts | Vendors | Invoices | Procurement | Admin |
|------|-----------|---------|----------|-------------|-------|
| Admin | Full CRUD | Full CRUD | Full CRUD | Full CRUD | Full |
| Contract Officer | Full CRUD | Read/Evaluate | Create/Read | Read | No |
| Finance Officer | Read | Read | Full CRUD | Read | No |
| Procurement Officer | Read | Full CRUD | Read | Full CRUD | No |
| Viewer | Read | Read | Read | Read | No |

---

## 7. Contract Lifecycle States

```
  ┌──────────┐     ┌──────────┐     ┌──────────┐
  │  DRAFT   │────►│ PENDING  │────►│ ACTIVE   │
  └──────────┘     │ APPROVAL │     └────┬─────┘
                   └──────────┘          │
                                    ┌────┴─────┐
                              ┌─────┤          ├─────┐
                              │     └──────────┘     │
                         ┌────▼───┐            ┌─────▼────┐
                         │MODIFIED│            │ EXPIRING  │
                         └────┬───┘            └─────┬────┘
                              │                      │
                              └──────┬───────────────┘
                                     │
                              ┌──────▼──────┐
                              │  COMPLETED  │
                              └──────┬──────┘
                                     │
                              ┌──────▼──────┐
                              │  CLOSED OUT │
                              └─────────────┘

  (Any state can transition to CANCELLED or SUSPENDED)
```

---

## 8. Security Architecture

- **Authentication:** JWT-based token authentication
- **Password Security:** bcrypt hashing with salt rounds
- **Authorization:** Role-based access control (RBAC)
- **Audit Trail:** All CRUD operations logged with timestamps
- **Input Validation:** Server-side validation on all endpoints
- **CORS:** Configurable allowed origins
- **Data Classification:** Supports UNCLASSIFIED / CUI / CONFIDENTIAL labels

---

## 9. Directory Structure

```
ContractCommand/
├── ai/                          # Architecture & AI reference docs
│   ├── architecture/
│   │   └── SYSTEM_ARCHITECTURE.md
│   └── plans/
│       └── PROJECT_PLAN.md
├── server/                      # Backend
│   ├── config/
│   │   └── database.js          # DB connection & init
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication
│   │   └── audit.js             # Audit logging
│   ├── routes/
│   │   ├── auth.js
│   │   ├── contracts.js
│   │   ├── vendors.js
│   │   ├── invoices.js
│   │   ├── procurement.js
│   │   └── dashboard.js
│   ├── seed.js                  # Database seeding
│   └── index.js                 # Express server entry
├── public/                      # Frontend
│   ├── css/
│   │   └── styles.css           # Complete design system
│   ├── js/
│   │   ├── app.js               # Main application & routing
│   │   ├── api.js               # API client wrapper
│   │   ├── auth.js              # Auth UI module
│   │   ├── dashboard.js         # Dashboard module
│   │   ├── contracts.js         # Contracts module
│   │   ├── vendors.js           # Vendors module
│   │   ├── invoices.js          # Invoices module
│   │   ├── procurement.js       # Procurement module
│   │   └── utils.js             # Shared utilities
│   └── index.html               # SPA entry point
├── package.json
└── README.md
```

---

## 10. Performance Considerations

- SQLite for fast embedded queries (no external DB server needed)
- Client-side SPA reduces server round-trips
- Pagination on all list endpoints (default 25 per page)
- Indexed database columns for frequent queries
- Lightweight CSS with no framework overhead

---

## 11. Future Enhancements (v2.0 Roadmap)

- [ ] Document attachment & file management
- [ ] Email notification system
- [ ] Advanced analytics with ML predictions
- [ ] Multi-tenancy support
- [ ] Integration with SAM.gov & FPDS
- [ ] Workflow automation engine
- [ ] Mobile-responsive PWA
- [ ] Real-time collaboration via WebSockets

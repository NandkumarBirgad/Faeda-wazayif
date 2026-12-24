# Faeda Jobs — API & RBAC Overview

> Quick onboarding guide for backend and frontend developers.

## Tech Stack
- **Backend:** Python, Flask, SQLAlchemy, Gunicorn (`app/blueprints/*`, `services/*`)
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, TanStack Query, Zustand (`frontend/`)
- **Database:** SQLite locally (`instance/database.db`), PostgreSQL in production (`DATABASE_URL`)
- **Live Preview (Render):** `https://faeda-wazayif-1-ndtk.onrender.com/` (deployed from `feature/admin-ui`)

## Authentication & RBAC
- **Login:** `POST /login` (accepts JSON or form data). Returns cookie session + Bearer token (`services/auth_token.py`).
- **CSRF Protection:** `services/csrf_protect.py` (automatically exempts `Authorization: Bearer <token>` and stateless JSON API calls).
- **Roles:**
  - `candidate` — Job seekers, teams, market value, co-op student portal (`/candidate/*`)
  - `company` — Employers, hiring, team recruitment, billing (`/company/*`)
  - `university` — Academic dashboards, co-op supervision, evaluations, KPIs (`/university/*`)
  - `admin` — Unified control panel (`super_admin`, `finance_admin`, `marketing_admin`, `content_moderator`, `support_moderator`) (`/admin/*`)
- **Frontend Guards:** `frontend/src/shared/components/guards/AuthGuard.tsx` and `RoleGuard.tsx`

## Core Blueprints (`app/blueprints/`)
| Blueprint | Purpose |
| :--- | :--- |
| `customers.py` | Candidate auth, login, profile, applications |
| `companies.py` / `company_panel.py` | Employer profiles, jobs, teams, hiring |
| `universities.py` | University registration, students, co-op |
| `admin_v1.py` | Admin dashboard, users, employees/RBAC, moderation |
| `billing_v1.py` | Plans, subscriptions, Moyasar payments, ZATCA invoices |
| `campaigns_v1.py` | Social feed, campaigns, likes/comments |
| `chat_v1.py` / `mail_v1.py` | Real-time messaging & institutional mail |
| `marketing_v1.py` | Marketing studio, CMS blocks, approvals |
| `portal_v1.py` | Expanded 66-screen workflows + Unified Ecosystem Shop orders |

## Expanded Portal Endpoints (`portal_v1.py`, prefix `/api/v1`)
| Method & Path | Description |
| :--- | :--- |
| `GET / POST / DELETE /api/v1/candidate/experience` | Candidate experience & projects (`#10`) |
| `POST /api/v1/portal/plans/checkout` | Plans & payment checkout (`#11`) |
| `GET / POST /api/v1/portal/shop/orders` | Unified Ecosystem Shop orders (`/shop`) |
| `POST /api/v1/portal/teams/<id>/recruit` | Company team recruitment offers (`#6`) |
| `GET /api/v1/university/coop-coordinator` | Faculty supervisors & evaluations (`#26`) |
| `POST / DELETE /api/v1/university/coop-coordinator/faculty` | Add/remove faculty supervisors (`#26`) |
| `POST / PATCH /api/v1/university/evaluations` | Submit (`#27`) & approve/return (`#33`) evaluations |
| `GET / PUT /api/v1/university/structure/matrix` | University RBAC permissions matrix (`#29`) |
| `POST /api/v1/portal/university/register` | 4-step university onboarding (`#30`) |
| `GET /api/v1/university/access` | Access management roster & security settings (`#32`) |
| `POST /api/v1/university/access/invite` | Invite institutional user (`#32`) |
| `PUT /api/v1/university/access/security` | Toggle 2FA / timeout / domain lock / Nafath (`#32`) |

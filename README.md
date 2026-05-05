# Hospital Billing Application

## Overview
Enterprise-grade hospital billing application with the following core functionality:
- Login / authentication
- OPD billing generation
- IPD billing generation
- Secure backend API with layered architecture
- React + TypeScript frontend for modern UI

## Architecture

- `backend/`
  - `src/controllers/` — request handlers
  - `src/services/` — business logic
  - `src/routes/` — REST endpoints
  - `src/middleware/` — auth and validation
  - `src/models/` — domain models or data interfaces

- `frontend/`
  - `src/pages/` — page-level views
  - `src/components/` — reusable components
  - `src/services/` — API clients
  - `src/types.ts` — shared type definitions

## Tech stack
- Backend: Node.js, Express, TypeScript, JWT authentication
- Frontend: React, TypeScript, Vite
- Data layer: SQLite persistence via `better-sqlite3`
- Features: patient records, role-based access, OPD/IPD billing, invoice PDF export

## Getting started

### Backend

Default credentials are seeded in SQLite:
- admin / Admin@123
- cashier / Cashier@123
- doctor / Doctor@123

```powershell
cd hsptl_billing/backend
npm install
npm run dev
```

### Frontend

```powershell
cd hsptl_billing/frontend
npm install
npm run dev
```

## Extensions
- Add PostgreSQL or SQL Server repository layer
- Add RBAC for hospital user roles (admin, cashier, doctor)
- Add patient record management and database persistence
- Add invoice export / PDF generation
- Add audit logging and billing reports
- Add insurance claim support and patient history

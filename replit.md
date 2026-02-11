# WTPS Roster - Multi-Site Rostering & Time-Tracking App

## Overview

This is a full-stack Multi-Site Rostering & Time-Tracking application designed for Australian pharmacy businesses. The core purpose is to manage employee shifts across multiple sites, track clock-in/clock-out events with geofencing, and automatically calculate payroll by splitting worked hours into penalty rate categories (Standard 100%, Early Morning 150%, Evening 125%, Late Evening 150%, Saturday, Sunday, Public Holiday) per fortnight — compatible with Xero Payroll export.

Key business rules include:
- **Australian Pharmacy Industry Award (MA000012)** pay rate logic with configurable multipliers
- **Unpaid meal break deduction** using the "Highest Penalty Deduction Rule" — breaks are subtracted from the highest-penalty time segments first
- **Geofenced clock-in/clock-out** — employees must be within a configurable radius of their work site
- **Fortnightly pay period** grouping for payroll summaries
- **Public Holiday calendar** management affecting all sites/employees
- **Role-based access**: staff see clock-in and their shifts; managers/admins see dashboards, roster management, payroll, and settings

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **React** with **TypeScript**, bundled via **Vite**
- **Wouter** for client-side routing (lightweight alternative to React Router)
- **TanStack React Query** for server state management and API data fetching
- **Shadcn/UI** component library (new-york style) built on Radix UI primitives
- **Tailwind CSS** for styling with CSS variables for theming (light/dark mode support)
- **react-big-calendar** for roster calendar views
- **Recharts** for payroll analytics charts
- **react-hook-form** with **zod** resolvers for form validation
- Custom fonts: Outfit (display), DM Sans (body), JetBrains Mono (monospace)
- Path aliases: `@/` → `client/src/`, `@shared/` → `shared/`, `@assets/` → `attached_assets/`

### Backend
- **Express 5** (Node.js) with TypeScript, run via **tsx**
- Session-based authentication using **Passport.js** with local strategy
- **MemoryStore** for sessions (should be replaced with `connect-pg-simple` for production)
- Password hashing via Node.js `scrypt`
- Geofencing validation using the Haversine formula for clock-in/clock-out location verification
- API routes defined in `server/routes.ts` with shared route/schema definitions in `shared/routes.ts`
- In development, Vite dev server is used as middleware; in production, static files are served from `dist/public`

### Data Layer
- **PostgreSQL** database (required — `DATABASE_URL` environment variable must be set)
- **Drizzle ORM** for database queries and schema definition
- **drizzle-zod** for generating Zod validation schemas from Drizzle table definitions
- Schema defined in `shared/schema.ts` — shared between client and server
- Database migrations via `drizzle-kit push` (schema push approach, not migration files)

### Database Schema (key tables)
- **users** — staff members with roles (staff/manager/admin), categories (pharmacist/pharmacy_assistant/delivery_admin), base rates, pin codes
- **sites** — work locations with geofencing (lat/lng/radius), timezone
- **user_sites** — many-to-many join table for user-site assignments
- **shifts** — scheduled shifts with start/end times, status (scheduled/completed/cancelled)
- **clock_events** — timestamped clock-in/clock-out records with geolocation data
- **payroll_settings** — configurable pay rate multipliers (early morning, evening, late evening, Saturday, Sunday, public holiday), break settings, fortnightly cycle start date
- **public_holidays** — dates flagged as public holidays affecting pay calculations

### Build System
- Development: `npm run dev` — runs tsx with Vite HMR middleware
- Production build: `npm run build` — Vite builds client to `dist/public`, esbuild bundles server to `dist/index.cjs`
- Type checking: `npm run check`
- Database schema push: `npm run db:push`

### Key Design Patterns
- **Shared schemas**: Zod schemas and route definitions in `shared/` are used by both client and server for type safety and validation
- **Storage interface pattern**: `IStorage` interface in `server/storage.ts` abstracts database operations, implemented by `DatabaseStorage` class
- **Custom hooks pattern**: Each domain has its own React hook (`use-auth`, `use-clock`, `use-roster`, `use-admin`) encapsulating API calls and mutations
- **Protected routes**: Role-based route guarding in `App.tsx` with automatic redirects

## External Dependencies

### Database
- **PostgreSQL** — primary data store, connected via `DATABASE_URL` environment variable
- **Drizzle ORM** with `node-postgres` (pg) driver

### Authentication
- **Passport.js** with local strategy for username/password auth
- **express-session** for session management

### Key NPM Packages
- `express` v5 — HTTP server
- `drizzle-orm` / `drizzle-kit` / `drizzle-zod` — ORM and schema tools
- `zod` — runtime validation
- `date-fns` — date manipulation (used extensively for payroll date logic)
- `react-big-calendar` + `moment` — calendar UI for roster views
- `recharts` — charts for dashboard analytics
- `react-day-picker` — calendar picker component
- `wouter` — client-side routing
- `@tanstack/react-query` — server state management
- `framer-motion` — animations
- `lucide-react` — icon library
- Full Shadcn/UI component suite (Radix UI primitives)

### Planned/Referenced Integrations
- **Xero Payroll** — export compatibility (payroll summary format designed for Xero import)
- `xlsx` package included in build allowlist for spreadsheet export capability
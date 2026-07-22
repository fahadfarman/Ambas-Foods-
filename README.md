# Ambas Foods — Employee Attendance Management App

A production-grade Employee Attendance Management mobile app for **Ambas
Foods — Abbottabad Office**, built with **React Native (Expo) + TypeScript**
on the frontend and **Firebase** (Authentication, Firestore, Storage, Cloud
Functions, Cloud Messaging) on the backend.

Two role-based experiences ship from one codebase:

- **Employee app** — GPS/geofenced check-in & check-out, selfie
  verification, attendance history, leave requests, reports (PDF/Excel),
  announcements, holiday calendar, notifications, biometric login, dark
  mode.
- **Admin app** — real-time attendance dashboard, employee CRUD, attendance
  corrections, leave approvals, company-wide reports, office
  location/timing/rules configuration, department & holiday management,
  announcement & push-notification broadcasting, and an audit log.

## Tech Stack

| Layer | Choice |
|---|---|
| App framework | Expo (React Native), TypeScript |
| Navigation | React Navigation (native-stack + bottom-tabs), role-based routing |
| State | Redux Toolkit |
| UI | React Native Paper (Material Design 3), custom theme |
| Backend | Firebase Auth, Cloud Firestore, Cloud Storage, Cloud Functions, Cloud Messaging |
| Maps/Location | `react-native-maps`, `expo-location` (Haversine geofencing) |
| Camera/Biometrics | `expo-camera`, `expo-image-picker`, `expo-local-authentication` |
| Exports | `expo-print` (PDF), `xlsx` (Excel) |
| Validation | `zod` |

## Project Structure

```
src/
  components/       Reusable UI (StatCard, StatusBadge, EmptyState, skeletons, ...)
  config/           Firebase app initialization
  hooks/            useAuth, useLocation, useBiometricAuth
  navigation/        RootNavigator + role-based Auth/Employee/Admin navigators
  screens/
    auth/           Login, Forgot Password
    employee/       Dashboard, Check-In/Out, History, Leave, Reports, Profile, ...
    admin/          Dashboard, Employees, Attendance, Leave, Settings, ...
    shared/         Notifications, Announcements, Holidays, Settings
  services/         Firestore/Storage/Functions service layer (one module per domain)
  store/            Redux Toolkit store + slices
  theme/            MD3 light/dark theme, brand palette
  types/            Domain models mirroring Firestore documents
  utils/            Geofencing, attendance math, date helpers, PDF/Excel export, validation

functions/          Cloud Functions (Admin SDK): employee creation, push delivery,
                    scheduled absentee sweep
firebase/           firestore.rules, firestore.indexes.json, storage.rules
scripts/seedData.ts Seeds reference data + demo admin/employee accounts
docs/               Architecture, setup, and deployment guides
```

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the Firestore schema
and attendance workflow, [`docs/SETUP_GUIDE.md`](docs/SETUP_GUIDE.md) to run
the app locally, and [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) to ship it.

## Quick Start

```bash
npm install
cp .env.example .env        # fill in your Firebase project config
npm run seed                # optional: seed departments, rules, demo accounts
npm start                   # Expo dev server (scan QR with Expo Go, or press i/a)
```

Demo accounts created by `npm run seed`:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@ambasfoods.com` | `ChangeMe123!` |
| Employee | `employee@ambasfoods.com` | `ChangeMe123!` |

**Change these passwords immediately in any non-local environment.**

## Status

This is a complete, functioning v1 foundation: every module in the spec has
a real screen wired to real Firestore/Storage/Functions logic (not mocked
UI) — geofenced check-in/out, working-hours/overtime/late calculation,
leave workflow with notifications, admin corrections with audit logging,
PDF/Excel export, and role-scoped Firestore/Storage security rules. QR-code
attendance and full offline-conflict UI are the two "Optional" spec items
left as follow-ups — see `docs/ARCHITECTURE.md` for what's stubbed vs. live.

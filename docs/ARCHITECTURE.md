# Architecture

## Layering

```
screens/  →  hooks/ + store/ (Redux)  →  services/  →  Firebase (config/firebase.ts)
                                            ↑
                                        utils/ (pure functions: geofencing, attendance math, dates, export)
```

- **`services/`** is the only layer that talks to Firebase directly. Every
  Firestore collection has one service module (`attendanceService.ts`,
  `leaveService.ts`, etc.) exporting plain async functions — no React, no
  Redux. This keeps business logic (geofence checks, late/overtime
  calculation, audit logging) unit-testable and swappable independent of UI.
- **`store/`** holds only server-derived UI state (today's attendance, the
  current employee list, notifications) via Redux Toolkit slices. Screens
  dispatch after calling a service function; there is no thunk/middleware
  layer because services already return plain promises.
- **`utils/`** is pure, dependency-free logic: `geofencing.ts` (Haversine
  distance), `attendanceCalculations.ts` (late/overtime/half-day rules),
  `dateHelpers.ts`, and the PDF/Excel exporters.
- **`navigation/`** switches between `AuthNavigator`, `EmployeeNavigator`,
  and `AdminNavigator` based on `auth.profile.role` in Redux — this is the
  entire role-based-access boundary on the client; Firestore rules are the
  real enforcement layer (see below).

## Firestore Schema

| Collection | Doc ID | Purpose |
|---|---|---|
| `users` | Firebase Auth UID | Employee/admin profile, role, department, employment status |
| `attendance` | `${employeeId}_${YYYY-MM-DD}` | One doc per employee per day: check-in/out events, hours, status |
| `leaveRequests` | auto-id | Leave applications + review state |
| `departments` / `designations` | auto-id | Org reference data |
| `holidays` | auto-id | Public/company holidays, publish flag |
| `announcements` | auto-id | Company/department announcements |
| `officeSettings` | `"default"` | Geofence + shift timing config (singleton doc) |
| `attendanceRules` | `"default"` | Late/half-day/overtime thresholds (singleton doc) |
| `notifications` | auto-id | Personal or broadcast push/in-app notifications |
| `activityLogs` | auto-id | Append-only audit trail (logins, corrections, approvals) |

Full field-level types are in `src/types/models.ts` — that file is the
single source of truth for document shape.

**Why `${employeeId}_${date}` as the attendance doc id:** it makes
check-in/out idempotent (`setDoc`/`updateDoc` on a deterministic id instead
of querying-then-writing), and lets Firestore rules validate "is this the
caller's own record" without a second read.

## Attendance Workflow

```
Employee opens Check-In screen
  → useLocation captures GPS + reverse-geocoded address
  → evaluateGeofence() compares against officeSettings (Haversine distance)
  → if outside radius: blocked with distance shown, no write occurs
  → if inside: checkIn() writes attendance/{employeeId_date}
      - isLateCheckIn() compares against officeSettings.startTime + grace period
      - status = 'late' or 'present'
Employee opens Check-Out screen (geofence re-verified)
  → calculateShift() computes net hours (minus lunch break) and overtime
  → status may downgrade to 'half_day' if under threshold
Admin dashboard / reports read the same attendance collection in real time
```

`functions/src/index.ts` runs `dailyAbsenteeSweep` at 20:00 Asia/Karachi to
mark any active employee with no attendance doc for the day as `absent`
(skipped on published holidays) — this is the automatic version of the
`markAbsentees` helper `attendanceService.ts` exposes for on-demand admin
use.

## Security Model

- **Firestore rules** (`firebase/firestore.rules`) are the actual
  authorization boundary: `isAdmin()` reads the caller's own `users/{uid}`
  doc; employees can only read/write their own `attendance` and
  `leaveRequests` docs, and only through a narrow field allowlist (e.g. a
  self check-out update may only touch `checkOut`/`workingHours`/etc., never
  `status` arbitrarily or another employee's record).
- **Storage rules** (`firebase/storage.rules`) mirror this: selfie/leave
  attachment paths are keyed by `employeeId`, and rules call
  `firestore.get()` to confirm the caller's own profile's `employeeId`
  matches the path before allowing read/write.
- **Employee creation** cannot go through the client SDK
  (`createUserWithEmailAndPassword` would hijack the *admin's* signed-in
  session — a well-known Firebase client SDK limitation). Instead
  `AddEmployeeScreen` calls the `createEmployee` Cloud Function, which uses
  the Admin SDK and never touches the caller's session.
- **Device verification**: `authService.signIn` records up to 5 recent
  device ids per user (`trustedDeviceIds`) on every successful login — an
  audit signal today; promote to a hard block (reject unknown devices) once
  HR confirms the device-per-employee policy.
- **Audit log**: `activityLogService.logActivity` is called from every
  admin mutation (employee edits, attendance corrections, leave
  review) and from login/logout — readable only by admins per the rules
  above.

## Offline Support

`config/firebase.ts` initializes Firestore with
`persistentLocalCache` + `persistentMultipleTabManager`, so reads are served
from cache when offline and writes queue locally and flush automatically on
reconnect — no custom sync code needed for the "Offline Data
Synchronization" requirement.

## What's Stubbed vs. Live

Everything listed as a screen is wired to real Firestore/Storage logic —
this is not a click-through mock. Two "Optional" spec items are explicitly
left as documented follow-ups rather than faked:

- **QR Code Check-In** — not implemented; `expo-camera` is already a
  dependency, so this is an additive screen (scan a per-office QR that
  encodes the same geofence check already used for GPS check-in).
- **Push notification delivery** — `notificationService.createNotification`
  writes the Firestore doc; actual device delivery happens in the
  `sendPushOnNotificationCreate` Cloud Function, which requires FCM to be
  enabled and each device's token registered (client-side token
  registration via `expo-notifications` + writing to `users.fcmTokens` is
  the one remaining wire-up — see `docs/DEPLOYMENT.md`).

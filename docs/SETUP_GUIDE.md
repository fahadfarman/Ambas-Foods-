# Setup Guide

## 1. Prerequisites

- Node.js 20+, npm
- Expo CLI (`npx expo` — no global install needed)
- A Firebase project (create one at https://console.firebase.google.com)
- Xcode (iOS simulator) and/or Android Studio (Android emulator), or the
  Expo Go app on a physical device
- Firebase CLI for deploying rules/functions: `npm install -g firebase-tools`

## 2. Firebase Project Setup

1. Create a Firebase project.
2. Enable **Authentication → Email/Password**.
3. Create a **Cloud Firestore** database (production mode).
4. Enable **Cloud Storage**.
5. Enable **Cloud Messaging** (for push notifications).
6. Add a Web app (even though this is React Native, the JS SDK uses the Web
   app config) under Project Settings → General → Your apps, and copy the
   config values into `.env` (see `.env.example`).
7. Upgrade the project to the **Blaze (pay-as-you-go) plan** — required for
   Cloud Functions (used for employee creation and push delivery).

## 3. Local Environment

```bash
git clone <this repo>
cd ambas-foods-attendance
npm install
cp .env.example .env
```

Fill in `.env` with your Firebase Web app config. For `react-native-maps` on
Android, also set `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` (Google Cloud Console →
Maps SDK for Android/iOS) and add it to `app.json` under
`android.config.googleMaps.apiKey` before a production build (see
`docs/DEPLOYMENT.md`).

## 4. Deploy Firestore Rules, Indexes, and Storage Rules

```bash
firebase login
firebase use --add          # select your Firebase project
firebase deploy --only firestore:rules,firestore:indexes,storage
```

## 5. Deploy Cloud Functions

```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

This deploys `createEmployee` (admin-only employee provisioning),
`sendPushOnNotificationCreate` (FCM delivery), and `dailyAbsenteeSweep`
(scheduled absentee marking).

## 6. Seed Reference Data (optional but recommended)

1. Firebase Console → Project Settings → Service Accounts → Generate new
   private key. Save the file as `scripts/serviceAccountKey.json` (already
   gitignored).
2. `npm run seed`

This creates departments, designations, default office settings/attendance
rules, two holidays, a welcome announcement, and demo `admin@ambasfoods.com`
/ `employee@ambasfoods.com` accounts (password `ChangeMe123!` — change
immediately outside of local testing).

## 7. Run the App

```bash
npm start
```

Press `i` for iOS simulator, `a` for Android emulator, or scan the QR code
with the Expo Go app on a physical device. Location, camera, and biometric
prompts require a real device or a simulator with location simulation
enabled (Xcode: Features → Location; Android emulator: Extended Controls →
Location).

## 8. First Login

Sign in as `admin@ambasfoods.com`. From **More → Office Location**, drag the
map pin to the actual Ambas Foods Abbottabad office and confirm the geofence
radius before onboarding real employees — check-in will reject anyone
outside it.

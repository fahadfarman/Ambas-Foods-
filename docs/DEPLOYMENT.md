# Deployment

## Mobile App (EAS Build)

```bash
npm install -g eas-cli
eas login
eas build:configure          # generates eas.json, links an EAS project id
```

Update `app.json` → `expo.extra.eas.projectId` with the id EAS gives you,
and `android.package` / `ios.bundleIdentifier` if you rename the app.

### Android

```bash
eas build --platform android --profile production
```

Requires `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` set and mirrored into
`app.json` → `android.config.googleMaps.apiKey` (react-native-maps needs it
baked into the native build, not just read at runtime).

### iOS

```bash
eas build --platform ios --profile production
```

Requires an Apple Developer account; EAS handles signing certificates
interactively on first run.

### Store Submission

```bash
eas submit --platform android
eas submit --platform ios
```

## Firebase Backend

Firestore rules, indexes, storage rules, and Cloud Functions are deployed
independently of the mobile app build:

```bash
firebase deploy --only firestore:rules,firestore:indexes,storage,functions
```

Treat this as part of your release checklist — a mobile build with new
Firestore query shapes will fail at runtime ("missing index") if you forget
to deploy `firestore.indexes.json` first.

## Push Notifications (FCM) — Remaining Wire-Up

The backend delivery path (`sendPushOnNotificationCreate` Cloud Function) is
implemented and deploys with the rest of `functions/`. To go fully live:

1. **iOS**: upload an APNs authentication key in Firebase Console → Project
   Settings → Cloud Messaging.
2. **Client token registration**: on app start (after login), call
   `Notifications.getExpoPushTokenAsync()` / the native FCM token API via
   `expo-notifications`, and append it to `users/{uid}.fcmTokens` (already
   modeled in `src/types/models.ts`; wire a `registerPushToken` call in
   `AuthProvider` alongside the existing device-verification logic in
   `authService.signIn`).
3. Confirm delivery by creating a document in `notifications/` (e.g. via the
   Admin → Notification Center screen) and checking Cloud Functions logs
   (`firebase functions:log`).

## Environment Promotion (staging → production)

Firebase has no built-in environment concept — use **separate Firebase
projects** for staging and production, each with its own `.env` file and
EAS build profile (`eas.json` → `build.staging` / `build.production` with
different `env` blocks pointing at the right `.env`). Never point a
production mobile build at the staging Firebase project or vice versa.

## Monitoring & Rollback

- **Firestore rules / Functions**: `firebase deploy` versions are visible
  and revertible from the Firebase Console (Functions → each function has a
  version history; Rules has a "Rules playground" and history tab).
- **Mobile app**: use EAS Update for JS-only hotfixes
  (`eas update --branch production`) without a full store resubmission;
  reserve `eas build` for native dependency changes (e.g. adding a new
  Expo module).

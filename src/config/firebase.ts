import { initializeApp, getApps, getApp } from "firebase/app";
// `firebase/auth`'s package exports don't carry a "react-native" condition
// through to `getReactNativePersistence` on this SDK version, so the
// React-Native-aware build is imported directly from the scoped package
// (whose own exports map does declare that condition) instead.
import {
  initializeAuth,
  getReactNativePersistence,
  getAuth,
} from "@firebase/auth";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore -- no official types for the RN persistence subpath
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getFunctions } from "firebase/functions";

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

// `initializeAuth` may only be called once per app instance; guard against
// Fast Refresh re-invoking this module during development.
export const auth = (() => {
  try {
    return initializeAuth(firebaseApp, {
      persistence: getReactNativePersistence(ReactNativeAsyncStorage),
    });
  } catch {
    return getAuth(firebaseApp);
  }
})();

// Offline persistence with multi-tab support enables the "Offline Data
// Synchronization" requirement: writes queue locally and sync automatically
// once connectivity returns, and reads fall back to cache when offline.
export const db = initializeFirestore(firebaseApp, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager(),
  }),
});

export const storage = getStorage(firebaseApp);

export const functions = getFunctions(firebaseApp);

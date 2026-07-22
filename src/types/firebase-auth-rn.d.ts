/**
 * `@firebase/auth`'s package.json exposes React Native's AsyncStorage
 * persistence via a top-level "react-native" field that Metro's bundler
 * resolves correctly at runtime, but that TypeScript's module resolution
 * doesn't follow (it's a Metro-specific convention, not part of Node's
 * "exports" conditions) — so the generic `auth-public.d.ts` TypeScript
 * picks up omits this RN-only export. This augmentation restores its type.
 */
import type { Persistence } from "firebase/auth";

declare module "@firebase/auth" {
  export function getReactNativePersistence(storage: unknown): Persistence;
}

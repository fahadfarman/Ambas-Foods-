import { Platform } from "react-native";
import * as Device from "expo-device";
import * as Application from "expo-application";

/**
 * Stable per-install device identifier used for the "device verification"
 * and audit trail requirements. Android exposes a persistent ANDROID_ID;
 * iOS only exposes an identifierForVendor (resets if all vendor apps are
 * uninstalled, which is an acceptable trade-off here).
 */
export async function getDeviceId(): Promise<string> {
  if (Platform.OS === "android") {
    return Application.getAndroidId() ?? "unknown-android-device";
  }
  const iosId = await Application.getIosIdForVendorAsync();
  return iosId ?? "unknown-ios-device";
}

export function getDeviceLabel(): string {
  return `${Device.manufacturer ?? ""} ${Device.modelName ?? "Unknown device"}`.trim();
}

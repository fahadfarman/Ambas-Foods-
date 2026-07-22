import { useCallback } from "react";
import * as LocalAuthentication from "expo-local-authentication";

export function useBiometricAuth() {
  const isAvailable = useCallback(async (): Promise<boolean> => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    return hasHardware && isEnrolled;
  }, []);

  const authenticate = useCallback(async (): Promise<boolean> => {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Unlock Ambas Foods Attendance",
      fallbackLabel: "Use passcode",
      cancelLabel: "Cancel",
    });
    return result.success;
  }, []);

  return { isAvailable, authenticate };
}

import React, { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { Button, HelperText, Surface, Text, useTheme } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as ImagePicker from "expo-image-picker";
import { ScreenContainer } from "@/components/ScreenContainer";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "@/hooks/useLocation";
import { getDeviceId } from "@/utils/deviceInfo";
import { checkIn, evaluateGeofence } from "@/services/attendanceService";
import { uploadCheckInSelfie } from "@/services/storageService";
import { setToday } from "@/store/slices/attendanceSlice";
import { useAppDispatch } from "@/store/hooks";
import { todayYmd } from "@/utils/dateHelpers";
import type { EmployeeStackParamList } from "@/navigation/types";

export function CheckInScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<EmployeeStackParamList>>();
  const { profile } = useAuth();
  const { captureLocation, loading: locating } = useLocation();

  const [selfieUri, setSelfieUri] = useState<string | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [withinGeofence, setWithinGeofence] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [lastLocation, setLastLocation] = useState<Awaited<ReturnType<typeof captureLocation>> | null>(null);

  async function handleVerifyLocation() {
    setError(null);
    try {
      const location = await captureLocation();
      setLastLocation(location);
      const guard = await evaluateGeofence(location.latitude, location.longitude);
      setDistance(guard.distanceMeters);
      setWithinGeofence(guard.allowed);
      if (!guard.allowed) setError(guard.reason ?? "You are outside the office geofence.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to verify location.");
    }
  }

  async function handleTakeSelfie() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setError("Camera permission is required for selfie verification.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.6, allowsEditing: true, aspect: [1, 1] });
    if (!result.canceled && result.assets[0]) {
      setSelfieUri(result.assets[0].uri);
    }
  }

  async function handleCheckIn() {
    if (!profile) return;
    if (!lastLocation || !withinGeofence) {
      setError("Verify your location before checking in.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const deviceId = await getDeviceId();
      const dateYmd = todayYmd();
      let photoUrl: string | null = null;
      if (selfieUri) {
        photoUrl = await uploadCheckInSelfie(profile.employeeId, dateYmd, selfieUri);
      }
      const record = await checkIn({
        user: profile,
        dateYmd,
        latitude: lastLocation.latitude,
        longitude: lastLocation.longitude,
        address: lastLocation.address,
        deviceId,
        photoUrl,
      });
      dispatch(setToday(record));
      navigation.goBack();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Check-in failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScreenContainer>
      <Surface style={styles.card} elevation={1}>
        <Text variant="titleMedium">1. Verify Office Location</Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}>
          We use GPS geofencing to confirm you're at the Ambas Foods office.
        </Text>
        <Button mode="outlined" icon="crosshairs-gps" style={{ marginTop: 12 }} loading={locating} onPress={handleVerifyLocation}>
          {lastLocation ? "Re-verify Location" : "Verify My Location"}
        </Button>
        {distance != null ? (
          <Text
            variant="bodySmall"
            style={{ marginTop: 8, color: withinGeofence ? theme.colors.primary : theme.colors.error }}
          >
            {withinGeofence ? "Within office range" : "Outside office range"} · {Math.round(distance)}m from office
          </Text>
        ) : null}
        {lastLocation?.address ? (
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 2 }}>
            {lastLocation.address}
          </Text>
        ) : null}
      </Surface>

      <Surface style={styles.card} elevation={1}>
        <Text variant="titleMedium">2. Selfie Verification (Optional)</Text>
        <View style={styles.selfieRow}>
          {selfieUri ? (
            <Image source={{ uri: selfieUri }} style={styles.selfiePreview} />
          ) : (
            <View style={[styles.selfiePreview, styles.selfiePlaceholder, { backgroundColor: theme.colors.surfaceVariant }]} />
          )}
          <Button mode="outlined" icon="camera-outline" onPress={handleTakeSelfie}>
            {selfieUri ? "Retake Selfie" : "Take Selfie"}
          </Button>
        </View>
      </Surface>

      {error ? <HelperText type="error">{error}</HelperText> : null}

      <Button
        mode="contained"
        icon="login"
        disabled={!withinGeofence || submitting}
        loading={submitting}
        onPress={handleCheckIn}
      >
        Confirm Check-In
      </Button>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 16 },
  selfieRow: { flexDirection: "row", alignItems: "center", gap: 16, marginTop: 12 },
  selfiePreview: { width: 72, height: 72, borderRadius: 36 },
  selfiePlaceholder: { alignItems: "center", justifyContent: "center" },
});

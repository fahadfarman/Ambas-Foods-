import React, { useState } from "react";
import { StyleSheet } from "react-native";
import { Button, HelperText, Surface, Text, useTheme } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenContainer } from "@/components/ScreenContainer";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "@/hooks/useLocation";
import { getDeviceId } from "@/utils/deviceInfo";
import { checkOut, evaluateGeofence } from "@/services/attendanceService";
import { setToday } from "@/store/slices/attendanceSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { todayYmd } from "@/utils/dateHelpers";
import type { EmployeeStackParamList } from "@/navigation/types";

export function CheckOutScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<EmployeeStackParamList>>();
  const { profile } = useAuth();
  const { captureLocation, loading: locating } = useLocation();
  const today = useAppSelector((s) => s.attendance.today);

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

  async function handleCheckOut() {
    if (!profile || !lastLocation || !withinGeofence) {
      setError("Verify your location before checking out.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const deviceId = await getDeviceId();
      const record = await checkOut({
        user: profile,
        dateYmd: todayYmd(),
        latitude: lastLocation.latitude,
        longitude: lastLocation.longitude,
        address: lastLocation.address,
        deviceId,
      });
      dispatch(setToday(record));
      navigation.goBack();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Check-out failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScreenContainer>
      <Surface style={styles.card} elevation={1}>
        <Text variant="titleMedium">Checked in at</Text>
        <Text variant="headlineSmall" style={{ marginTop: 4 }}>
          {today?.checkIn ? new Date(today.checkIn.time).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }) : "--:--"}
        </Text>
      </Surface>

      <Surface style={styles.card} elevation={1}>
        <Text variant="titleMedium">Verify Office Location</Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}>
          Confirm you're still within the office geofence before checking out.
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
      </Surface>

      {error ? <HelperText type="error">{error}</HelperText> : null}

      <Button
        mode="contained"
        icon="logout"
        disabled={!withinGeofence || submitting}
        loading={submitting}
        onPress={handleCheckOut}
      >
        Confirm Check-Out
      </Button>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 16 },
});

import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button, HelperText, Switch, Text, TextInput, useTheme } from "react-native-paper";
import MapView, { Circle, Marker } from "react-native-maps";
import { ScreenContainer } from "@/components/ScreenContainer";
import { getOfficeSettings, updateOfficeSettings } from "@/services/officeSettingsService";
import type { OfficeSettings } from "@/types/models";

export function OfficeLocationSettingsScreen() {
  const theme = useTheme();
  const [settings, setSettings] = useState<OfficeSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    getOfficeSettings().then(setSettings);
  }, []);

  if (!settings) return null;

  async function handleSave() {
    setSaving(true);
    setMessage(null);
    try {
      await updateOfficeSettings(settings!);
      setMessage("Office location settings saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScreenContainer>
      <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
        Drag the map to reposition, or edit coordinates directly. The green circle shows the geofence radius —
        employees outside it cannot check in.
      </Text>

      <View style={styles.mapWrap}>
        <MapView
          style={StyleSheet.absoluteFill}
          initialRegion={{
            latitude: settings.latitude,
            longitude: settings.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
          onPress={(e) =>
            setSettings({ ...settings, latitude: e.nativeEvent.coordinate.latitude, longitude: e.nativeEvent.coordinate.longitude })
          }
        >
          <Marker
            draggable
            coordinate={{ latitude: settings.latitude, longitude: settings.longitude }}
            onDragEnd={(e) =>
              setSettings({ ...settings, latitude: e.nativeEvent.coordinate.latitude, longitude: e.nativeEvent.coordinate.longitude })
            }
          />
          <Circle
            center={{ latitude: settings.latitude, longitude: settings.longitude }}
            radius={settings.geofenceRadiusMeters}
            strokeColor={theme.colors.primary}
            fillColor={`${theme.colors.primary}22`}
          />
        </MapView>
      </View>

      <TextInput label="Office Name" mode="outlined" value={settings.officeName} onChangeText={(v) => setSettings({ ...settings, officeName: v })} />
      <TextInput
        label="Latitude"
        mode="outlined"
        keyboardType="numeric"
        value={String(settings.latitude)}
        onChangeText={(v) => setSettings({ ...settings, latitude: Number(v) || 0 })}
      />
      <TextInput
        label="Longitude"
        mode="outlined"
        keyboardType="numeric"
        value={String(settings.longitude)}
        onChangeText={(v) => setSettings({ ...settings, longitude: Number(v) || 0 })}
      />
      <TextInput
        label="Geofence Radius (meters)"
        mode="outlined"
        keyboardType="numeric"
        value={String(settings.geofenceRadiusMeters)}
        onChangeText={(v) => setSettings({ ...settings, geofenceRadiusMeters: Number(v) || 0 })}
      />

      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text variant="bodyMedium">Enable GPS Verification</Text>
        <Switch
          value={settings.gpsVerificationEnabled}
          onValueChange={(v) => setSettings({ ...settings, gpsVerificationEnabled: v })}
        />
      </View>

      {message ? <HelperText type="info">{message}</HelperText> : null}

      <Button mode="contained" onPress={handleSave} loading={saving} disabled={saving}>
        Save Office Location
      </Button>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  mapWrap: { height: 240, borderRadius: 16, overflow: "hidden" },
});

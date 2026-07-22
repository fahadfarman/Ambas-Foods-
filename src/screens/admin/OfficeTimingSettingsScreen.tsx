import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { Button, Chip, HelperText, Text, TextInput } from "react-native-paper";
import { ScreenContainer } from "@/components/ScreenContainer";
import { getOfficeSettings, updateOfficeSettings } from "@/services/officeSettingsService";
import type { OfficeSettings } from "@/types/models";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function OfficeTimingSettingsScreen() {
  const [settings, setSettings] = useState<OfficeSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    getOfficeSettings().then(setSettings);
  }, []);

  if (!settings) return null;

  function toggleWeekend(day: number) {
    const set = new Set(settings!.weekendDays);
    if (set.has(day)) set.delete(day);
    else set.add(day);
    setSettings({ ...settings!, weekendDays: Array.from(set).sort() });
  }

  async function handleSave() {
    setSaving(true);
    setMessage(null);
    try {
      await updateOfficeSettings(settings!);
      setMessage("Office timing settings saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScreenContainer>
      <TextInput
        label="Office Start Time (HH:mm)"
        mode="outlined"
        value={settings.startTime}
        onChangeText={(v) => setSettings({ ...settings, startTime: v })}
      />
      <TextInput
        label="Office End Time (HH:mm)"
        mode="outlined"
        value={settings.endTime}
        onChangeText={(v) => setSettings({ ...settings, endTime: v })}
      />
      <TextInput
        label="Grace Period (minutes)"
        mode="outlined"
        keyboardType="numeric"
        value={String(settings.gracePeriodMinutes)}
        onChangeText={(v) => setSettings({ ...settings, gracePeriodMinutes: Number(v) || 0 })}
      />
      <TextInput
        label="Lunch Break (minutes)"
        mode="outlined"
        keyboardType="numeric"
        value={String(settings.lunchBreakMinutes)}
        onChangeText={(v) => setSettings({ ...settings, lunchBreakMinutes: Number(v) || 0 })}
      />

      <Text variant="titleSmall">Weekend Days</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {DAYS.map((label, index) => (
          <Chip key={label} selected={settings.weekendDays.includes(index)} onPress={() => toggleWeekend(index)}>
            {label}
          </Chip>
        ))}
      </View>

      {message ? <HelperText type="info">{message}</HelperText> : null}

      <Button mode="contained" onPress={handleSave} loading={saving} disabled={saving}>
        Save Office Timing
      </Button>
    </ScreenContainer>
  );
}

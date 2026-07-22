import React, { useEffect, useState } from "react";
import { Button, HelperText, TextInput } from "react-native-paper";
import { ScreenContainer } from "@/components/ScreenContainer";
import { getAttendanceRules, updateAttendanceRules } from "@/services/officeSettingsService";
import type { AttendanceRules } from "@/types/models";

export function AttendanceRulesSettingsScreen() {
  const [rules, setRules] = useState<AttendanceRules | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    getAttendanceRules().then(setRules);
  }, []);

  if (!rules) return null;

  async function handleSave() {
    setSaving(true);
    setMessage(null);
    try {
      await updateAttendanceRules(rules!);
      setMessage("Attendance rules saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScreenContainer>
      <TextInput
        label="Late Entry Grace Period (minutes)"
        mode="outlined"
        keyboardType="numeric"
        value={String(rules.lateEntryGraceMinutes)}
        onChangeText={(v) => setRules({ ...rules, lateEntryGraceMinutes: Number(v) || 0 })}
      />
      <TextInput
        label="Half-Day Threshold (hours)"
        mode="outlined"
        keyboardType="numeric"
        value={String(rules.halfDayThresholdHours)}
        onChangeText={(v) => setRules({ ...rules, halfDayThresholdHours: Number(v) || 0 })}
      />
      <TextInput
        label="Full-Day Required Hours"
        mode="outlined"
        keyboardType="numeric"
        value={String(rules.fullDayRequiredHours)}
        onChangeText={(v) => setRules({ ...rules, fullDayRequiredHours: Number(v) || 0 })}
      />
      <TextInput
        label="Overtime Starts After (hours)"
        mode="outlined"
        keyboardType="numeric"
        value={String(rules.overtimeStartsAfterHours)}
        onChangeText={(v) => setRules({ ...rules, overtimeStartsAfterHours: Number(v) || 0 })}
      />
      <TextInput
        label="Overtime Multiplier"
        mode="outlined"
        keyboardType="numeric"
        value={String(rules.overtimeMultiplier)}
        onChangeText={(v) => setRules({ ...rules, overtimeMultiplier: Number(v) || 1 })}
      />
      <TextInput
        label="Auto-Absent After Minutes Late (blank = never)"
        mode="outlined"
        keyboardType="numeric"
        value={rules.absentAfterMinutesLate != null ? String(rules.absentAfterMinutesLate) : ""}
        onChangeText={(v) => setRules({ ...rules, absentAfterMinutesLate: v ? Number(v) : null })}
      />

      {message ? <HelperText type="info">{message}</HelperText> : null}

      <Button mode="contained" onPress={handleSave} loading={saving} disabled={saving}>
        Save Attendance Rules
      </Button>
    </ScreenContainer>
  );
}

import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { Button, Chip, HelperText, Text, TextInput } from "react-native-paper";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { doc, getDoc } from "firebase/firestore";
import { ScreenContainer } from "@/components/ScreenContainer";
import { attendanceCol } from "@/services/collections";
import { adminUpsertAttendance } from "@/services/attendanceService";
import { useAuth } from "@/hooks/useAuth";
import { todayYmd } from "@/utils/dateHelpers";
import type { AdminStackParamList } from "@/navigation/types";
import type { AttendanceRecord, AttendanceStatus } from "@/types/models";

type Props = NativeStackScreenProps<AdminStackParamList, "EditAttendance">;

const STATUSES: AttendanceStatus[] = ["present", "absent", "late", "half_day", "leave", "holiday"];

export function EditAttendanceScreen({ route, navigation }: Props) {
  const { profile: admin } = useAuth();
  const { recordId, employeeId, date } = route.params;

  const [status, setStatus] = useState<AttendanceStatus>("present");
  const [checkInTime, setCheckInTime] = useState("");
  const [checkOutTime, setCheckOutTime] = useState("");
  const [workingHours, setWorkingHours] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loadingExisting, setLoadingExisting] = useState(!!recordId);

  useEffect(() => {
    if (!recordId) {
      setLoadingExisting(false);
      return;
    }
    getDoc(doc(attendanceCol(), recordId)).then((snap) => {
      if (snap.exists()) {
        const record = snap.data();
        setStatus(record.status);
        setCheckInTime(record.checkIn ? new Date(record.checkIn.time).toISOString().slice(11, 16) : "");
        setCheckOutTime(record.checkOut ? new Date(record.checkOut.time).toISOString().slice(11, 16) : "");
        setWorkingHours(record.workingHours != null ? String(record.workingHours) : "");
      }
      setLoadingExisting(false);
    });
  }, [recordId]);

  async function handleSave() {
    if (!admin) return;
    if (reason.trim().length < 5) {
      setError("Provide a reason for this correction (min 5 characters).");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const targetEmployeeId = employeeId ?? "";
      const targetDate = date ?? todayYmd();
      const id = recordId ?? `${targetEmployeeId}_${targetDate}`;

      const record: Omit<AttendanceRecord, "createdAt" | "updatedAt"> = {
        id,
        employeeId: targetEmployeeId,
        userId: "",
        date: targetDate,
        status,
        checkIn: checkInTime
          ? {
              time: `${targetDate}T${checkInTime}:00.000Z`,
              latitude: 0,
              longitude: 0,
              address: "Manually entered by admin",
              deviceId: "admin-correction",
              photoUrl: null,
              withinGeofence: true,
              distanceFromOfficeMeters: 0,
            }
          : null,
        checkOut: checkOutTime
          ? {
              time: `${targetDate}T${checkOutTime}:00.000Z`,
              latitude: 0,
              longitude: 0,
              address: "Manually entered by admin",
              deviceId: "admin-correction",
              photoUrl: null,
              withinGeofence: true,
              distanceFromOfficeMeters: 0,
            }
          : null,
        workingHours: workingHours ? Number(workingHours) : null,
        overtimeHours: null,
        isLate: status === "late",
        isEarlyLeave: false,
        isManualEntry: true,
        manualEntryReason: reason,
        editedBy: null,
        editedAt: null,
      };

      await adminUpsertAttendance(record, admin.id, admin.fullName, reason);
      navigation.goBack();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save correction.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingExisting) return null;

  return (
    <ScreenContainer>
      <Text variant="titleSmall">Employee ID</Text>
      <TextInput mode="outlined" value={employeeId ?? ""} editable={false} />

      <Text variant="titleSmall">Status</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {STATUSES.map((s) => (
          <Chip key={s} selected={status === s} onPress={() => setStatus(s)}>
            {s.replace("_", " ")}
          </Chip>
        ))}
      </View>

      <TextInput label="Check-In Time (HH:mm)" mode="outlined" placeholder="09:00" value={checkInTime} onChangeText={setCheckInTime} />
      <TextInput label="Check-Out Time (HH:mm)" mode="outlined" placeholder="17:00" value={checkOutTime} onChangeText={setCheckOutTime} />
      <TextInput label="Working Hours" mode="outlined" keyboardType="numeric" value={workingHours} onChangeText={setWorkingHours} />
      <TextInput label="Reason for correction" mode="outlined" multiline numberOfLines={3} value={reason} onChangeText={setReason} />

      {error ? <HelperText type="error">{error}</HelperText> : null}

      <Button mode="contained" onPress={handleSave} loading={submitting} disabled={submitting}>
        Save Correction
      </Button>
    </ScreenContainer>
  );
}

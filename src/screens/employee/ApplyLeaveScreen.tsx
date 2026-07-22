import React, { useState } from "react";
import { View } from "react-native";
import { Button, Chip, HelperText, Text, TextInput } from "react-native-paper";
import * as DocumentPicker from "expo-document-picker";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenContainer } from "@/components/ScreenContainer";
import { DateField } from "@/components/DateField";
import { useAuth } from "@/hooks/useAuth";
import { applyForLeave, calculateLeaveDays } from "@/services/leaveService";
import { uploadLeaveAttachment } from "@/services/storageService";
import { leaveApplicationSchema } from "@/utils/validators";
import { todayYmd } from "@/utils/dateHelpers";
import type { EmployeeStackParamList } from "@/navigation/types";
import type { LeaveType } from "@/types/models";

const LEAVE_TYPES: { value: LeaveType; label: string }[] = [
  { value: "sick", label: "Sick" },
  { value: "casual", label: "Casual" },
  { value: "annual", label: "Annual" },
  { value: "emergency", label: "Emergency" },
];

export function ApplyLeaveScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<EmployeeStackParamList>>();
  const { profile } = useAuth();

  const [leaveType, setLeaveType] = useState<LeaveType>("casual");
  const [startDate, setStartDate] = useState(todayYmd());
  const [endDate, setEndDate] = useState(todayYmd());
  const [reason, setReason] = useState("");
  const [attachmentName, setAttachmentName] = useState<string | null>(null);
  const [attachmentUri, setAttachmentUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleAttach() {
    const result = await DocumentPicker.getDocumentAsync({ type: ["application/pdf", "image/*"] });
    if (!result.canceled && result.assets[0]) {
      setAttachmentUri(result.assets[0].uri);
      setAttachmentName(result.assets[0].name);
    }
  }

  async function handleSubmit() {
    if (!profile) return;
    setError(null);
    const parsed = leaveApplicationSchema.safeParse({ leaveType, startDate, endDate, reason });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    setSubmitting(true);
    try {
      const totalDays = calculateLeaveDays(startDate, endDate);
      const leaveId = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`;
      let attachmentUrls: string[] = [];
      if (attachmentUri && attachmentName) {
        const url = await uploadLeaveAttachment(profile.employeeId, leaveId, attachmentUri, attachmentName);
        attachmentUrls = [url];
      }

      await applyForLeave({
        employeeId: profile.employeeId,
        userId: profile.id,
        leaveType,
        startDate,
        endDate,
        totalDays,
        reason,
        attachmentUrls,
      });
      navigation.goBack();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit leave request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScreenContainer>
      <Text variant="titleSmall">Leave Type</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {LEAVE_TYPES.map((t) => (
          <Chip key={t.value} selected={leaveType === t.value} onPress={() => setLeaveType(t.value)}>
            {t.label}
          </Chip>
        ))}
      </View>

      <DateField label="Start Date" valueYmd={startDate} onChange={setStartDate} />
      <DateField label="End Date" valueYmd={endDate} onChange={setEndDate} minimumDate={new Date(startDate)} />

      <TextInput
        label="Reason"
        mode="outlined"
        multiline
        numberOfLines={4}
        value={reason}
        onChangeText={setReason}
      />

      <Button mode="outlined" icon="paperclip" onPress={handleAttach}>
        {attachmentName ?? "Attach Medical Certificate / Document"}
      </Button>

      {error ? <HelperText type="error">{error}</HelperText> : null}

      <Button mode="contained" onPress={handleSubmit} loading={submitting} disabled={submitting}>
        Submit Leave Request
      </Button>
    </ScreenContainer>
  );
}

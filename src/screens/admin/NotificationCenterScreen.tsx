import React, { useState } from "react";
import { View } from "react-native";
import { Button, Chip, HelperText, Text, TextInput } from "react-native-paper";
import { ScreenContainer } from "@/components/ScreenContainer";
import { createNotification } from "@/services/notificationService";
import type { NotificationType } from "@/types/models";

const TYPES: { value: NotificationType; label: string }[] = [
  { value: "attendance_reminder", label: "Attendance Reminder" },
  { value: "meeting_reminder", label: "Office Meeting" },
  { value: "holiday", label: "Holiday Notice" },
  { value: "emergency_alert", label: "Emergency Alert" },
  { value: "hr_update", label: "HR Update" },
];

export function NotificationCenterScreen() {
  const [type, setType] = useState<NotificationType>("hr_update");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSend() {
    if (!title.trim() || !body.trim()) return;
    setSending(true);
    setSent(false);
    try {
      await createNotification({
        title: title.trim(),
        body: body.trim(),
        type,
        targetUserId: null,
        targetDepartmentId: null,
        data: {},
      });
      setTitle("");
      setBody("");
      setSent(true);
    } finally {
      setSending(false);
    }
  }

  return (
    <ScreenContainer>
      <Text variant="titleSmall">Notification Type</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {TYPES.map((t) => (
          <Chip key={t.value} selected={type === t.value} onPress={() => setType(t.value)}>
            {t.label}
          </Chip>
        ))}
      </View>

      <TextInput label="Title" mode="outlined" value={title} onChangeText={setTitle} />
      <TextInput label="Message" mode="outlined" multiline numberOfLines={4} value={body} onChangeText={setBody} />

      {sent ? <HelperText type="info">Notification broadcast to all employees.</HelperText> : null}

      <Button mode="contained" icon="send" onPress={handleSend} loading={sending} disabled={sending}>
        Send to All Employees
      </Button>
    </ScreenContainer>
  );
}

import React, { useState } from "react";
import { View } from "react-native";
import { Button, HelperText, Text, TextInput } from "react-native-paper";
import { ScreenContainer } from "@/components/ScreenContainer";
import { changePassword } from "@/services/authService";

export function ChangePasswordScreen() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    setError(null);
    setSuccess(false);
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setSubmitting(true);
    try {
      await changePassword(password);
      setSuccess(true);
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to change password. Try logging in again first.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScreenContainer scrollable={false}>
      <View style={{ gap: 12, paddingTop: 8 }}>
        <Text variant="bodyMedium">Choose a new password for your account.</Text>
        <TextInput label="New password" mode="outlined" secureTextEntry value={password} onChangeText={setPassword} />
        <TextInput
          label="Confirm new password"
          mode="outlined"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />
        {error ? <HelperText type="error">{error}</HelperText> : null}
        {success ? <HelperText type="info">Password updated successfully.</HelperText> : null}
        <Button mode="contained" onPress={handleSubmit} loading={submitting} disabled={submitting}>
          Update Password
        </Button>
      </View>
    </ScreenContainer>
  );
}

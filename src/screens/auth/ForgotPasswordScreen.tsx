import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button, HelperText, Text, TextInput } from "react-native-paper";
import { sendPasswordReset } from "@/services/authService";
import { ScreenContainer } from "@/components/ScreenContainer";

export function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit() {
    setError(null);
    if (!email.includes("@")) {
      setError("Enter a valid email address");
      return;
    }
    setSubmitting(true);
    try {
      await sendPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send reset email");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScreenContainer scrollable={false}>
      <View style={styles.container}>
        <Text variant="bodyMedium" style={{ marginBottom: 16 }}>
          Enter your registered email address and we'll send you a link to reset your password.
        </Text>
        <TextInput
          label="Email"
          mode="outlined"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        {error ? <HelperText type="error">{error}</HelperText> : null}
        {sent ? <HelperText type="info">Reset email sent — check your inbox.</HelperText> : null}
        <Button mode="contained" onPress={handleSubmit} loading={submitting} disabled={submitting} style={{ marginTop: 8 }}>
          Send Reset Link
        </Button>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4, paddingTop: 8 },
});

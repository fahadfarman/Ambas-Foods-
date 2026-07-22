import React, { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";
import { Button, Checkbox, HelperText, Text, TextInput, useTheme } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { AuthStackParamList } from "@/navigation/types";
import { loginSchema } from "@/utils/validators";
import { signIn } from "@/services/authService";
import { getDeviceId } from "@/utils/deviceInfo";
import { useBiometricAuth } from "@/hooks/useBiometricAuth";
import { brand } from "@/theme/colors";

const REMEMBERED_EMAIL_KEY = "ambasfoods.rememberedEmail";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const theme = useTheme();
  const { isAvailable, authenticate } = useBiometricAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [biometricReady, setBiometricReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(REMEMBERED_EMAIL_KEY).then((stored) => {
      if (stored) setEmail(stored);
    });
    isAvailable().then(setBiometricReady);
  }, [isAvailable]);

  async function handleLogin() {
    setFormError(null);
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    setSubmitting(true);
    try {
      const deviceId = await getDeviceId();
      await signIn(parsed.data.email, parsed.data.password, deviceId);
      if (rememberMe) {
        await AsyncStorage.setItem(REMEMBERED_EMAIL_KEY, parsed.data.email);
      } else {
        await AsyncStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }
      // Navigation happens automatically via RootNavigator watching auth state.
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleBiometricLogin() {
    const success = await authenticate();
    if (success && email) {
      // Biometric unlock re-uses the last successful session; if Firebase
      // has already restored a session via persisted auth state, this is a
      // no-op fast path. Otherwise fall back to the password form.
      setFormError(null);
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.header, { backgroundColor: brand.primary }]}>
        <Text variant="headlineMedium" style={styles.headerTitle}>
          Ambas Foods
        </Text>
        <Text variant="bodyMedium" style={styles.headerSubtitle}>
          Attendance Management · Abbottabad Office
        </Text>
      </View>

      <View style={styles.form}>
        <TextInput
          label="Email"
          mode="outlined"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          left={<TextInput.Icon icon="email-outline" />}
        />
        <TextInput
          label="Password"
          mode="outlined"
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={setPassword}
          left={<TextInput.Icon icon="lock-outline" />}
          right={
            <TextInput.Icon
              icon={showPassword ? "eye-off-outline" : "eye-outline"}
              onPress={() => setShowPassword((v) => !v)}
            />
          }
        />

        <View style={styles.rowBetween}>
          <View style={styles.rememberRow}>
            <Checkbox
              status={rememberMe ? "checked" : "unchecked"}
              onPress={() => setRememberMe((v) => !v)}
            />
            <Text onPress={() => setRememberMe((v) => !v)}>Remember me</Text>
          </View>
          <Text style={{ color: theme.colors.primary }} onPress={() => navigation.navigate("ForgotPassword")}>
            Forgot password?
          </Text>
        </View>

        {formError ? <HelperText type="error">{formError}</HelperText> : null}

        <Button mode="contained" onPress={handleLogin} loading={submitting} disabled={submitting}>
          Sign In
        </Button>

        {biometricReady ? (
          <Button mode="outlined" icon="fingerprint" onPress={handleBiometricLogin}>
            Sign in with Biometrics
          </Button>
        ) : null}

        <Text variant="bodySmall" style={[styles.footerNote, { color: theme.colors.onSurfaceVariant }]}>
          Access is provisioned by HR. Contact your administrator if you don't have an account.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { paddingTop: 96, paddingBottom: 32, paddingHorizontal: 24, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  headerTitle: { color: "white", fontWeight: "700" },
  headerSubtitle: { color: "rgba(255,255,255,0.85)", marginTop: 4 },
  form: { padding: 24, gap: 14 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  rememberRow: { flexDirection: "row", alignItems: "center" },
  footerNote: { textAlign: "center", marginTop: 12 },
});

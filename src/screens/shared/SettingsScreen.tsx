import React from "react";
import { List, RadioButton, Switch, Text } from "react-native-paper";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { ScreenContainer } from "@/components/ScreenContainer";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setThemePreference, ThemePreference } from "@/store/slices/themeSlice";
import { useAuth } from "@/hooks/useAuth";
import { signOutUser } from "@/services/authService";
import { updateEmployee } from "@/services/employeeService";

type Props = NativeStackScreenProps<Record<string, object | undefined>, string>;

export function SettingsScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const preference = useAppSelector((s) => s.theme.preference);
  const { profile } = useAuth();

  async function handleThemeChange(value: string) {
    dispatch(setThemePreference(value as ThemePreference));
  }

  async function toggleBiometric(value: boolean) {
    if (!profile) return;
    await updateEmployee(profile.id, { biometricEnabled: value }, profile.id, profile.fullName);
  }

  return (
    <ScreenContainer>
      <List.Section>
        <List.Subheader>Appearance</List.Subheader>
        <RadioButton.Group onValueChange={handleThemeChange} value={preference}>
          <List.Item title="Light" left={() => <RadioButton value="light" />} onPress={() => handleThemeChange("light")} />
          <List.Item title="Dark" left={() => <RadioButton value="dark" />} onPress={() => handleThemeChange("dark")} />
          <List.Item
            title="Use device setting"
            left={() => <RadioButton value="system" />}
            onPress={() => handleThemeChange("system")}
          />
        </RadioButton.Group>
      </List.Section>

      <List.Section>
        <List.Subheader>Security</List.Subheader>
        <List.Item
          title="Biometric login"
          description="Use fingerprint or Face ID to unlock the app"
          right={() => <Switch value={profile?.biometricEnabled ?? false} onValueChange={toggleBiometric} />}
        />
        <List.Item
          title="Change password"
          left={(props) => <List.Icon {...props} icon="lock-reset" />}
          onPress={() => navigation.navigate("ChangePassword")}
        />
      </List.Section>

      <List.Section>
        <List.Subheader>Account</List.Subheader>
        <List.Item
          title="Log out"
          titleStyle={{ color: "#C0392B" }}
          left={(props) => <List.Icon {...props} icon="logout" color="#C0392B" />}
          onPress={() => signOutUser(profile)}
        />
      </List.Section>

      <Text variant="bodySmall" style={{ textAlign: "center", opacity: 0.6, marginTop: 12 }}>
        Ambas Foods Attendance v1.0.0
      </Text>
    </ScreenContainer>
  );
}

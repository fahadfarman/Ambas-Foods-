import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { Avatar, Button, Dialog, Divider, List, Portal, Surface, Text, useTheme } from "react-native-paper";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { doc, getDoc } from "firebase/firestore";
import { ScreenContainer } from "@/components/ScreenContainer";
import { usersCol } from "@/services/collections";
import { setEmploymentStatus } from "@/services/employeeService";
import { sendPasswordReset } from "@/services/authService";
import { useAuth } from "@/hooks/useAuth";
import { useAppSelector } from "@/store/hooks";
import { formatFriendlyDate } from "@/utils/dateHelpers";
import type { AdminStackParamList } from "@/navigation/types";
import type { UserProfile } from "@/types/models";

type Props = NativeStackScreenProps<AdminStackParamList, "EmployeeDetail">;

export function EmployeeDetailScreen({ route }: Props) {
  const theme = useTheme();
  const { profile: admin } = useAuth();
  const departments = useAppSelector((s) => s.directory.departments);
  const designations = useAppSelector((s) => s.directory.designations);
  const [employee, setEmployee] = useState<UserProfile | null>(null);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getDoc(doc(usersCol(), route.params.employeeUid)).then((snap) => {
      if (snap.exists()) setEmployee(snap.data());
    });
  }, [route.params.employeeUid]);

  if (!employee || !admin) return null;

  const department = departments.find((d) => d.id === employee.departmentId)?.name ?? "Unassigned";
  const designation = designations.find((d) => d.id === employee.designationId)?.title ?? "Unassigned";
  const isActive = employee.employmentStatus === "active";

  async function handleToggleStatus() {
    setBusy(true);
    try {
      await setEmploymentStatus(employee!.id, isActive ? "inactive" : "active", admin!.id, admin!.fullName);
      setEmployee({ ...employee!, employmentStatus: isActive ? "inactive" : "active" });
    } finally {
      setBusy(false);
      setConfirmVisible(false);
    }
  }

  async function handleResetPassword() {
    await sendPasswordReset(employee!.email);
  }

  return (
    <ScreenContainer>
      <Surface style={{ borderRadius: 20, padding: 20, alignItems: "center", backgroundColor: theme.colors.surface }} elevation={1}>
        <Avatar.Text label={employee.fullName.slice(0, 2).toUpperCase()} size={72} />
        <Text variant="titleLarge" style={{ marginTop: 12 }}>
          {employee.fullName}
        </Text>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          {designation} · {department}
        </Text>
      </Surface>

      <Surface style={{ borderRadius: 16, backgroundColor: theme.colors.surface }} elevation={1}>
        <List.Item title="Employee ID" description={employee.employeeId} left={(p) => <List.Icon {...p} icon="badge-account-outline" />} />
        <Divider />
        <List.Item title="Email" description={employee.email} left={(p) => <List.Icon {...p} icon="email-outline" />} />
        <Divider />
        <List.Item title="Phone" description={employee.phone} left={(p) => <List.Icon {...p} icon="phone-outline" />} />
        <Divider />
        <List.Item
          title="Joining Date"
          description={formatFriendlyDate(employee.joiningDate)}
          left={(p) => <List.Icon {...p} icon="calendar-outline" />}
        />
        <Divider />
        <List.Item
          title="Salary"
          description={employee.salary != null ? `PKR ${employee.salary.toLocaleString()}` : "Not set"}
          left={(p) => <List.Icon {...p} icon="cash" />}
        />
        <Divider />
        <List.Item
          title="Employment Status"
          description={employee.employmentStatus}
          left={(p) => <List.Icon {...p} icon={isActive ? "check-decagram" : "close-octagon-outline"} />}
        />
      </Surface>

      <View style={{ gap: 10 }}>
        <Button mode="outlined" icon="lock-reset" onPress={handleResetPassword}>
          Send Password Reset Email
        </Button>
        <Button
          mode={isActive ? "outlined" : "contained"}
          textColor={isActive ? "#C0392B" : undefined}
          icon={isActive ? "account-off-outline" : "account-check-outline"}
          onPress={() => setConfirmVisible(true)}
        >
          {isActive ? "Deactivate Employee" : "Activate Employee"}
        </Button>
      </View>

      <Portal>
        <Dialog visible={confirmVisible} onDismiss={() => setConfirmVisible(false)}>
          <Dialog.Title>{isActive ? "Deactivate" : "Activate"} employee?</Dialog.Title>
          <Dialog.Content>
            <Text>
              {isActive
                ? `${employee.fullName} will no longer be able to sign in or check in/out.`
                : `${employee.fullName} will regain access to the app.`}
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setConfirmVisible(false)}>Cancel</Button>
            <Button onPress={handleToggleStatus} loading={busy}>
              Confirm
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScreenContainer>
  );
}

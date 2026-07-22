import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { Button, HelperText, Menu, TextInput } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenContainer } from "@/components/ScreenContainer";
import { DateField } from "@/components/DateField";
import { createEmployeeAccount } from "@/services/authService";
import { listDepartments, listDesignations } from "@/services/directoryService";
import { employeeFormSchema } from "@/utils/validators";
import { todayYmd } from "@/utils/dateHelpers";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setDepartments, setDesignations } from "@/store/slices/directorySlice";
import type { AdminStackParamList } from "@/navigation/types";

function generateTempPassword(): string {
  return `Ambas${Math.random().toString(36).slice(-8)}!`;
}

export function AddEmployeeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AdminStackParamList>>();
  const dispatch = useAppDispatch();
  const departments = useAppSelector((s) => s.directory.departments);
  const designations = useAppSelector((s) => s.directory.designations);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [joiningDate, setJoiningDate] = useState(todayYmd());
  const [salary, setSalary] = useState("");
  const [departmentId, setDepartmentId] = useState<string | null>(null);
  const [designationId, setDesignationId] = useState<string | null>(null);
  const [deptMenuOpen, setDeptMenuOpen] = useState(false);
  const [designationMenuOpen, setDesignationMenuOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    listDepartments().then((list) => dispatch(setDepartments(list)));
    listDesignations().then((list) => dispatch(setDesignations(list)));
  }, [dispatch]);

  async function handleSubmit() {
    setError(null);
    setSuccess(null);
    const parsed = employeeFormSchema.safeParse({
      fullName,
      email,
      phone,
      employeeId,
      departmentId,
      designationId,
      joiningDate,
      salary: salary ? Number(salary) : null,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }

    setSubmitting(true);
    try {
      const tempPassword = generateTempPassword();
      await createEmployeeAccount({ ...parsed.data, tempPassword });
      setSuccess(`Employee created. Temporary password: ${tempPassword} (share securely with the employee).`);
      setTimeout(() => navigation.goBack(), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create employee.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScreenContainer>
      <TextInput label="Full Name" mode="outlined" value={fullName} onChangeText={setFullName} />
      <TextInput label="Email" mode="outlined" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextInput label="Phone" mode="outlined" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
      <TextInput label="Employee ID" mode="outlined" value={employeeId} onChangeText={setEmployeeId} placeholder="AMB-0012" />

      <Menu
        visible={deptMenuOpen}
        onDismiss={() => setDeptMenuOpen(false)}
        anchor={
          <TextInput
            label="Department"
            mode="outlined"
            editable={false}
            value={departments.find((d) => d.id === departmentId)?.name ?? ""}
            onPressIn={() => setDeptMenuOpen(true)}
            right={<TextInput.Icon icon="menu-down" onPress={() => setDeptMenuOpen(true)} />}
          />
        }
      >
        {departments.map((d) => (
          <Menu.Item key={d.id} title={d.name} onPress={() => { setDepartmentId(d.id); setDeptMenuOpen(false); }} />
        ))}
      </Menu>

      <Menu
        visible={designationMenuOpen}
        onDismiss={() => setDesignationMenuOpen(false)}
        anchor={
          <TextInput
            label="Designation"
            mode="outlined"
            editable={false}
            value={designations.find((d) => d.id === designationId)?.title ?? ""}
            onPressIn={() => setDesignationMenuOpen(true)}
            right={<TextInput.Icon icon="menu-down" onPress={() => setDesignationMenuOpen(true)} />}
          />
        }
      >
        {designations.map((d) => (
          <Menu.Item key={d.id} title={d.title} onPress={() => { setDesignationId(d.id); setDesignationMenuOpen(false); }} />
        ))}
      </Menu>

      <DateField label="Joining Date" valueYmd={joiningDate} onChange={setJoiningDate} />
      <TextInput label="Salary (optional)" mode="outlined" keyboardType="numeric" value={salary} onChangeText={setSalary} />

      {error ? <HelperText type="error">{error}</HelperText> : null}
      {success ? <HelperText type="info">{success}</HelperText> : null}

      <Button mode="contained" onPress={handleSubmit} loading={submitting} disabled={submitting}>
        Create Employee
      </Button>
    </ScreenContainer>
  );
}

import React, { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { Button, Dialog, IconButton, List, Portal, Text, TextInput } from "react-native-paper";
import { ScreenContainer } from "@/components/ScreenContainer";
import { EmptyState } from "@/components/EmptyState";
import {
  createDepartment,
  createDesignation,
  deleteDepartment,
  deleteDesignation,
  listDepartments,
  listDesignations,
} from "@/services/directoryService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setDepartments, setDesignations } from "@/store/slices/directorySlice";

export function DepartmentManagementScreen() {
  const dispatch = useAppDispatch();
  const departments = useAppSelector((s) => s.directory.departments);
  const designations = useAppSelector((s) => s.directory.designations);

  const [deptDialogOpen, setDeptDialogOpen] = useState(false);
  const [designationDialogOpen, setDesignationDialogOpen] = useState(false);
  const [newDeptName, setNewDeptName] = useState("");
  const [newDesignationTitle, setNewDesignationTitle] = useState("");

  const load = useCallback(async () => {
    const [depts, designs] = await Promise.all([listDepartments(), listDesignations()]);
    dispatch(setDepartments(depts));
    dispatch(setDesignations(designs));
  }, [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAddDepartment() {
    if (!newDeptName.trim()) return;
    await createDepartment({ name: newDeptName.trim(), description: null, headOfDepartmentId: null });
    setNewDeptName("");
    setDeptDialogOpen(false);
    await load();
  }

  async function handleAddDesignation() {
    if (!newDesignationTitle.trim()) return;
    await createDesignation({ title: newDesignationTitle.trim(), departmentId: null });
    setNewDesignationTitle("");
    setDesignationDialogOpen(false);
    await load();
  }

  return (
    <ScreenContainer>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text variant="titleMedium">Departments</Text>
        <Button icon="plus" onPress={() => setDeptDialogOpen(true)}>
          Add
        </Button>
      </View>
      {departments.length === 0 ? (
        <EmptyState icon="office-building-outline" title="No departments yet" />
      ) : (
        departments.map((d) => (
          <List.Item
            key={d.id}
            title={d.name}
            left={(p) => <List.Icon {...p} icon="office-building-outline" />}
            right={(p) => <IconButton {...p} icon="delete-outline" onPress={async () => { await deleteDepartment(d.id); load(); }} />}
          />
        ))
      )}

      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
        <Text variant="titleMedium">Designations</Text>
        <Button icon="plus" onPress={() => setDesignationDialogOpen(true)}>
          Add
        </Button>
      </View>
      {designations.length === 0 ? (
        <EmptyState icon="badge-account-outline" title="No designations yet" />
      ) : (
        designations.map((d) => (
          <List.Item
            key={d.id}
            title={d.title}
            left={(p) => <List.Icon {...p} icon="badge-account-outline" />}
            right={(p) => <IconButton {...p} icon="delete-outline" onPress={async () => { await deleteDesignation(d.id); load(); }} />}
          />
        ))
      )}

      <Portal>
        <Dialog visible={deptDialogOpen} onDismiss={() => setDeptDialogOpen(false)}>
          <Dialog.Title>New Department</Dialog.Title>
          <Dialog.Content>
            <TextInput label="Department Name" mode="outlined" value={newDeptName} onChangeText={setNewDeptName} />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDeptDialogOpen(false)}>Cancel</Button>
            <Button onPress={handleAddDepartment}>Add</Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog visible={designationDialogOpen} onDismiss={() => setDesignationDialogOpen(false)}>
          <Dialog.Title>New Designation</Dialog.Title>
          <Dialog.Content>
            <TextInput label="Designation Title" mode="outlined" value={newDesignationTitle} onChangeText={setNewDesignationTitle} />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDesignationDialogOpen(false)}>Cancel</Button>
            <Button onPress={handleAddDesignation}>Add</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScreenContainer>
  );
}

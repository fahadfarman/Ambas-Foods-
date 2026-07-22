import React, { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { Button, Chip, Dialog, FAB, IconButton, Menu, Portal, Surface, Switch, Text, TextInput, useTheme } from "react-native-paper";
import { ScreenContainer } from "@/components/ScreenContainer";
import { EmptyState } from "@/components/EmptyState";
import { createAnnouncement, deleteAnnouncement, listAnnouncements, listDepartments } from "@/services/directoryService";
import { useAuth } from "@/hooks/useAuth";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setAnnouncements, setDepartments } from "@/store/slices/directorySlice";
import type { AnnouncementAudience } from "@/types/models";

export function AnnouncementManagementScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { profile: admin } = useAuth();
  const announcements = useAppSelector((s) => s.directory.announcements);
  const departments = useAppSelector((s) => s.directory.departments);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState<AnnouncementAudience>("all");
  const [departmentId, setDepartmentId] = useState<string | null>(null);
  const [deptMenuOpen, setDeptMenuOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    const [list, depts] = await Promise.all([listAnnouncements(), listDepartments()]);
    dispatch(setAnnouncements(list));
    dispatch(setDepartments(depts));
  }, [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate() {
    if (!admin || !title.trim() || !body.trim()) return;
    setSubmitting(true);
    try {
      await createAnnouncement({
        title: title.trim(),
        body: body.trim(),
        audience,
        departmentId: audience === "department" ? departmentId : null,
        createdBy: admin.id,
        pinned,
      });
      setTitle("");
      setBody("");
      setPinned(false);
      setDialogOpen(false);
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScreenContainer scrollable={false}>
      {announcements.length === 0 ? (
        <EmptyState icon="bullhorn-outline" title="No announcements yet" />
      ) : (
        <View style={{ padding: 16, gap: 10 }}>
          {announcements.map((a) => (
            <Surface key={a.id} style={{ borderRadius: 14, padding: 14, backgroundColor: theme.colors.surface }} elevation={1}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text variant="titleSmall" style={{ flex: 1 }}>
                  {a.title}
                </Text>
                <IconButton icon="delete-outline" size={18} onPress={async () => { await deleteAnnouncement(a.id); load(); }} />
              </View>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}>
                {a.body}
              </Text>
              <Text variant="labelSmall" style={{ marginTop: 6, color: theme.colors.onSurfaceVariant }}>
                {a.audience === "all" ? "All employees" : `Department: ${departments.find((d) => d.id === a.departmentId)?.name ?? "-"}`}
              </Text>
            </Surface>
          ))}
        </View>
      )}

      <FAB icon="plus" style={{ position: "absolute", right: 16, bottom: 16 }} onPress={() => setDialogOpen(true)} />

      <Portal>
        <Dialog visible={dialogOpen} onDismiss={() => setDialogOpen(false)}>
          <Dialog.Title>New Announcement</Dialog.Title>
          <Dialog.Content style={{ gap: 12 }}>
            <TextInput label="Title" mode="outlined" value={title} onChangeText={setTitle} />
            <TextInput label="Message" mode="outlined" multiline numberOfLines={4} value={body} onChangeText={setBody} />
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Chip selected={audience === "all"} onPress={() => setAudience("all")}>
                All Employees
              </Chip>
              <Chip selected={audience === "department"} onPress={() => setAudience("department")}>
                By Department
              </Chip>
            </View>
            {audience === "department" ? (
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
            ) : null}
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text>Pin to top</Text>
              <Switch value={pinned} onValueChange={setPinned} />
            </View>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogOpen(false)}>Cancel</Button>
            <Button onPress={handleCreate} loading={submitting}>
              Publish
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScreenContainer>
  );
}

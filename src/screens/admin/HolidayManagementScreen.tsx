import React, { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { Button, Chip, Dialog, FAB, IconButton, Portal, Surface, Switch, Text, TextInput, useTheme } from "react-native-paper";
import { ScreenContainer } from "@/components/ScreenContainer";
import { DateField } from "@/components/DateField";
import { EmptyState } from "@/components/EmptyState";
import { createHoliday, deleteHoliday, listHolidays, updateHoliday } from "@/services/directoryService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setHolidays } from "@/store/slices/directorySlice";
import { formatFriendlyDate, todayYmd } from "@/utils/dateHelpers";
import type { Holiday, HolidayType } from "@/types/models";

export function HolidayManagementScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const holidays = useAppSelector((s) => s.directory.holidays);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(todayYmd());
  const [type, setType] = useState<HolidayType>("public");
  const [published, setPublished] = useState(true);

  const load = useCallback(async () => {
    const list = await listHolidays(false);
    dispatch(setHolidays(list));
  }, [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAdd() {
    if (!title.trim()) return;
    await createHoliday({ title: title.trim(), date, type, description: null, published });
    setTitle("");
    setDialogOpen(false);
    await load();
  }

  async function togglePublished(h: Holiday) {
    await updateHoliday(h.id, { published: !h.published });
    await load();
  }

  return (
    <ScreenContainer scrollable={false}>
      {holidays.length === 0 ? (
        <EmptyState icon="calendar-star" title="No holidays configured" />
      ) : (
        <View style={{ padding: 16, gap: 10, flex: 1 }}>
          {holidays.map((h) => (
            <Surface key={h.id} style={{ borderRadius: 14, padding: 14, backgroundColor: theme.colors.surface }} elevation={1}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <View style={{ flex: 1 }}>
                  <Text variant="titleSmall">{h.title}</Text>
                  <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                    {formatFriendlyDate(h.date)} · {h.type === "public" ? "Public" : "Company"}
                  </Text>
                </View>
                <Chip compact>{h.published ? "Published" : "Draft"}</Chip>
                <IconButton icon="delete-outline" onPress={async () => { await deleteHoliday(h.id); load(); }} />
              </View>
              <Button compact onPress={() => togglePublished(h)} style={{ alignSelf: "flex-start" }}>
                {h.published ? "Unpublish" : "Publish"}
              </Button>
            </Surface>
          ))}
        </View>
      )}

      <FAB icon="plus" style={{ position: "absolute", right: 16, bottom: 16 }} onPress={() => setDialogOpen(true)} />

      <Portal>
        <Dialog visible={dialogOpen} onDismiss={() => setDialogOpen(false)}>
          <Dialog.Title>New Holiday</Dialog.Title>
          <Dialog.Content style={{ gap: 12 }}>
            <TextInput label="Title" mode="outlined" value={title} onChangeText={setTitle} />
            <DateField label="Date" valueYmd={date} onChange={setDate} />
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Chip selected={type === "public"} onPress={() => setType("public")}>
                Public
              </Chip>
              <Chip selected={type === "company"} onPress={() => setType("company")}>
                Company
              </Chip>
            </View>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text>Publish immediately</Text>
              <Switch value={published} onValueChange={setPublished} />
            </View>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogOpen(false)}>Cancel</Button>
            <Button onPress={handleAdd}>Add</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScreenContainer>
  );
}

import React, { useCallback, useEffect, useState } from "react";
import { FlatList, View } from "react-native";
import { Button, Chip, Dialog, Portal, Surface, Text, TextInput, useTheme } from "react-native-paper";
import { ScreenContainer } from "@/components/ScreenContainer";
import { EmptyState } from "@/components/EmptyState";
import { ListSkeleton } from "@/components/LoadingSkeleton";
import { listAllLeaveRequests, reviewLeaveRequest } from "@/services/leaveService";
import { useAuth } from "@/hooks/useAuth";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setAllLeaveRequests, upsertLeaveRequest } from "@/store/slices/leaveSlice";
import { formatFriendlyDate } from "@/utils/dateHelpers";
import type { LeaveRequest, LeaveStatus } from "@/types/models";

const FILTERS: (LeaveStatus | "all")[] = ["all", "pending", "approved", "rejected"];

export function LeaveManagementAdminScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { profile: admin } = useAuth();
  const requests = useAppSelector((s) => s.leave.allRequests);
  const [filter, setFilter] = useState<LeaveStatus | "all">("pending");
  const [loading, setLoading] = useState(true);
  const [activeRequest, setActiveRequest] = useState<LeaveRequest | null>(null);
  const [decision, setDecision] = useState<"approved" | "rejected" | null>(null);
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await listAllLeaveRequests();
    dispatch(setAllLeaveRequests(list));
    setLoading(false);
  }, [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = filter === "all" ? requests : requests.filter((r) => r.status === filter);

  function openReview(request: LeaveRequest, d: "approved" | "rejected") {
    setActiveRequest(request);
    setDecision(d);
    setRemarks("");
  }

  async function handleConfirmReview() {
    if (!activeRequest || !decision || !admin) return;
    setSubmitting(true);
    try {
      await reviewLeaveRequest(activeRequest, decision, admin.id, admin.fullName, remarks);
      dispatch(upsertLeaveRequest({ ...activeRequest, status: decision, reviewRemarks: remarks }));
      setActiveRequest(null);
      setDecision(null);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScreenContainer scrollable={false}>
      <View style={{ padding: 16, paddingBottom: 0, flexDirection: "row", gap: 8 }}>
        {FILTERS.map((f) => (
          <Chip key={f} selected={filter === f} onPress={() => setFilter(f)}>
            {f}
          </Chip>
        ))}
      </View>

      {loading ? (
        <View style={{ padding: 16 }}>
          <ListSkeleton />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, gap: 10 }}
          onRefresh={load}
          refreshing={loading}
          ListEmptyComponent={<EmptyState icon="file-document-outline" title="No leave requests" />}
          renderItem={({ item }) => (
            <Surface style={{ borderRadius: 14, padding: 14, backgroundColor: theme.colors.surface }} elevation={1}>
              <Text variant="titleSmall">
                {item.employeeId} · {item.leaveType}
              </Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}>
                {formatFriendlyDate(item.startDate)} → {formatFriendlyDate(item.endDate)} · {item.totalDays} day(s)
              </Text>
              <Text variant="bodySmall" style={{ marginTop: 6 }}>
                {item.reason}
              </Text>
              {item.status === "pending" ? (
                <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
                  <Button mode="contained" style={{ flex: 1 }} onPress={() => openReview(item, "approved")}>
                    Approve
                  </Button>
                  <Button mode="outlined" textColor="#C0392B" style={{ flex: 1 }} onPress={() => openReview(item, "rejected")}>
                    Reject
                  </Button>
                </View>
              ) : (
                <Text style={{ marginTop: 8, fontWeight: "600", textTransform: "capitalize" }}>{item.status}</Text>
              )}
            </Surface>
          )}
        />
      )}

      <Portal>
        <Dialog visible={!!activeRequest} onDismiss={() => setActiveRequest(null)}>
          <Dialog.Title>{decision === "approved" ? "Approve" : "Reject"} Leave Request</Dialog.Title>
          <Dialog.Content>
            <TextInput label="Remarks (optional)" mode="outlined" value={remarks} onChangeText={setRemarks} multiline />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setActiveRequest(null)}>Cancel</Button>
            <Button onPress={handleConfirmReview} loading={submitting}>
              Confirm
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScreenContainer>
  );
}

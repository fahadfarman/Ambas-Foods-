import { addDoc, doc, getDocs, orderBy, query, updateDoc, where } from "firebase/firestore";
import { leaveRequestsCol, COLLECTIONS } from "@/services/collections";
import { db } from "@/config/firebase";
import { logActivity } from "@/services/activityLogService";
import { createNotification } from "@/services/notificationService";
import type { LeaveRequest, LeaveStatus } from "@/types/models";

type NewLeaveRequest = Omit<
  LeaveRequest,
  "id" | "status" | "reviewedBy" | "reviewRemarks" | "reviewedAt" | "createdAt" | "updatedAt"
>;

export async function applyForLeave(input: NewLeaveRequest): Promise<string> {
  const now = new Date().toISOString();
  const ref = await addDoc(leaveRequestsCol(), {
    ...input,
    status: "pending",
    reviewedBy: null,
    reviewRemarks: null,
    reviewedAt: null,
    createdAt: now,
    updatedAt: now,
  } as LeaveRequest);
  return ref.id;
}

export async function listLeaveRequestsForEmployee(employeeId: string): Promise<LeaveRequest[]> {
  const snap = await getDocs(
    query(leaveRequestsCol(), where("employeeId", "==", employeeId), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => d.data());
}

export async function listLeaveRequestsByStatus(status: LeaveStatus): Promise<LeaveRequest[]> {
  const snap = await getDocs(
    query(leaveRequestsCol(), where("status", "==", status), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => d.data());
}

export async function listAllLeaveRequests(): Promise<LeaveRequest[]> {
  const snap = await getDocs(query(leaveRequestsCol(), orderBy("createdAt", "desc")));
  return snap.docs.map((d) => d.data());
}

export async function reviewLeaveRequest(
  leaveRequest: LeaveRequest,
  decision: Extract<LeaveStatus, "approved" | "rejected">,
  reviewerId: string,
  reviewerName: string,
  remarks: string
): Promise<void> {
  const now = new Date().toISOString();
  await updateDoc(doc(db, COLLECTIONS.leaveRequests, leaveRequest.id), {
    status: decision,
    reviewedBy: reviewerId,
    reviewRemarks: remarks,
    reviewedAt: now,
    updatedAt: now,
  });

  await logActivity({
    actorId: reviewerId,
    actorName: reviewerName,
    action: decision === "approved" ? "leave_approved" : "leave_rejected",
    targetId: leaveRequest.id,
    description: `${decision === "approved" ? "Approved" : "Rejected"} ${leaveRequest.leaveType} leave for ${leaveRequest.employeeId}`,
    metadata: { remarks },
  });

  await createNotification({
    title: `Leave ${decision === "approved" ? "Approved" : "Rejected"}`,
    body: `Your ${leaveRequest.leaveType} leave request (${leaveRequest.startDate} to ${leaveRequest.endDate}) was ${decision}.${remarks ? ` Remarks: ${remarks}` : ""}`,
    type: "leave_status",
    targetUserId: leaveRequest.userId,
    targetDepartmentId: null,
    data: { leaveRequestId: leaveRequest.id },
  });
}

export function calculateLeaveDays(startYmd: string, endYmd: string): number {
  const start = new Date(`${startYmd}T00:00:00`);
  const end = new Date(`${endYmd}T00:00:00`);
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff + 1);
}

import { addDoc, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import { activityLogsCol } from "@/services/collections";
import type { ActivityLog } from "@/types/models";

type NewActivityLog = Omit<ActivityLog, "id" | "createdAt">;

export async function logActivity(entry: NewActivityLog): Promise<void> {
  await addDoc(activityLogsCol(), {
    ...entry,
    createdAt: new Date().toISOString(),
  } as ActivityLog);
}

export async function fetchRecentActivity(max = 100): Promise<ActivityLog[]> {
  const snap = await getDocs(query(activityLogsCol(), orderBy("createdAt", "desc"), limit(max)));
  return snap.docs.map((d) => d.data());
}

export async function fetchActivityForTarget(targetId: string): Promise<ActivityLog[]> {
  const snap = await getDocs(
    query(activityLogsCol(), where("targetId", "==", targetId), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => d.data());
}

import { doc, getDocs, orderBy, query, updateDoc, where } from "firebase/firestore";
import { usersCol, COLLECTIONS } from "@/services/collections";
import { db } from "@/config/firebase";
import { logActivity } from "@/services/activityLogService";
import type { EmploymentStatus, UserProfile } from "@/types/models";

export async function listEmployees(): Promise<UserProfile[]> {
  const snap = await getDocs(query(usersCol(), where("role", "==", "employee"), orderBy("fullName")));
  return snap.docs.map((d) => d.data());
}

export async function listEmployeesByDepartment(departmentId: string): Promise<UserProfile[]> {
  const snap = await getDocs(
    query(usersCol(), where("departmentId", "==", departmentId), orderBy("fullName"))
  );
  return snap.docs.map((d) => d.data());
}

export async function updateEmployee(
  employeeUid: string,
  patch: Partial<UserProfile>,
  adminId: string,
  adminName: string
): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.users, employeeUid), {
    ...patch,
    updatedAt: new Date().toISOString(),
  });
  await logActivity({
    actorId: adminId,
    actorName: adminName,
    action: "employee_updated",
    targetId: employeeUid,
    description: `Updated employee profile ${employeeUid}`,
    metadata: Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, String(v)])),
  });
}

export async function setEmploymentStatus(
  employeeUid: string,
  status: EmploymentStatus,
  adminId: string,
  adminName: string
): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.users, employeeUid), {
    employmentStatus: status,
    updatedAt: new Date().toISOString(),
  });
  await logActivity({
    actorId: adminId,
    actorName: adminName,
    action: "employee_deactivated",
    targetId: employeeUid,
    description: `Set employment status of ${employeeUid} to ${status}`,
    metadata: { status },
  });
}

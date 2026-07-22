/** Departments, designations, holidays, and announcements — low-write reference collections. */
import { addDoc, deleteDoc, doc, getDocs, orderBy, query, updateDoc, where } from "firebase/firestore";
import {
  announcementsCol,
  departmentsCol,
  designationsCol,
  holidaysCol,
  COLLECTIONS,
} from "@/services/collections";
import { db } from "@/config/firebase";
import { createNotification } from "@/services/notificationService";
import type { Announcement, Department, Designation, Holiday } from "@/types/models";

// ---- Departments ----
export async function listDepartments(): Promise<Department[]> {
  const snap = await getDocs(query(departmentsCol(), orderBy("name")));
  return snap.docs.map((d) => d.data());
}

export async function createDepartment(input: Omit<Department, "id" | "createdAt">): Promise<void> {
  await addDoc(departmentsCol(), { ...input, createdAt: new Date().toISOString() } as Department);
}

export async function updateDepartment(id: string, patch: Partial<Department>): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.departments, id), patch);
}

export async function deleteDepartment(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.departments, id));
}

// ---- Designations ----
export async function listDesignations(): Promise<Designation[]> {
  const snap = await getDocs(query(designationsCol(), orderBy("title")));
  return snap.docs.map((d) => d.data());
}

export async function createDesignation(input: Omit<Designation, "id" | "createdAt">): Promise<void> {
  await addDoc(designationsCol(), { ...input, createdAt: new Date().toISOString() } as Designation);
}

export async function deleteDesignation(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.designations, id));
}

// ---- Holidays ----
export async function listHolidays(publishedOnly = true): Promise<Holiday[]> {
  const constraints = publishedOnly ? [where("published", "==", true)] : [];
  const snap = await getDocs(query(holidaysCol(), ...constraints, orderBy("date")));
  return snap.docs.map((d) => d.data());
}

export async function createHoliday(input: Omit<Holiday, "id" | "createdAt">): Promise<void> {
  await addDoc(holidaysCol(), { ...input, createdAt: new Date().toISOString() } as Holiday);
}

export async function updateHoliday(id: string, patch: Partial<Holiday>): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.holidays, id), patch);
}

export async function deleteHoliday(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.holidays, id));
}

// ---- Announcements ----
export async function listAnnouncements(): Promise<Announcement[]> {
  const snap = await getDocs(query(announcementsCol(), orderBy("createdAt", "desc")));
  return snap.docs.map((d) => d.data());
}

export async function createAnnouncement(
  input: Omit<Announcement, "id" | "createdAt" | "updatedAt">
): Promise<void> {
  const now = new Date().toISOString();
  const ref = await addDoc(announcementsCol(), { ...input, createdAt: now, updatedAt: now } as Announcement);

  await createNotification({
    title: input.title,
    body: input.body.slice(0, 140),
    type: "announcement",
    targetUserId: null,
    targetDepartmentId: input.audience === "department" ? input.departmentId : null,
    data: { announcementId: ref.id },
  });
}

export async function updateAnnouncement(id: string, patch: Partial<Announcement>): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.announcements, id), {
    ...patch,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteAnnouncement(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.announcements, id));
}

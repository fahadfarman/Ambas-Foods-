import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { auth, db, functions } from "@/config/firebase";
import { usersCol, COLLECTIONS } from "@/services/collections";
import type { UserProfile } from "@/types/models";
import { logActivity } from "@/services/activityLogService";

export function subscribeToAuthChanges(callback: (user: FirebaseUser | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export async function signIn(email: string, password: string, deviceId: string): Promise<UserProfile> {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const profile = await getUserProfile(credential.user.uid);
  if (!profile) {
    throw new Error("No employee profile found for this account. Contact HR.");
  }
  if (profile.employmentStatus !== "active") {
    await signOut(auth);
    throw new Error("Your account has been deactivated. Contact HR.");
  }

  // Device verification: silently register new devices, first N are trusted.
  if (!profile.trustedDeviceIds.includes(deviceId)) {
    await updateDoc(doc(db, COLLECTIONS.users, profile.id), {
      trustedDeviceIds: [...profile.trustedDeviceIds, deviceId].slice(-5),
      updatedAt: new Date().toISOString(),
    });
  }

  await logActivity({
    actorId: profile.id,
    actorName: profile.fullName,
    action: "login",
    targetId: null,
    description: `${profile.fullName} logged in`,
    metadata: { deviceId },
  });

  return profile;
}

export async function signOutUser(profile: UserProfile | null): Promise<void> {
  if (profile) {
    await logActivity({
      actorId: profile.id,
      actorName: profile.fullName,
      action: "logout",
      targetId: null,
      description: `${profile.fullName} logged out`,
      metadata: {},
    });
  }
  await signOut(auth);
}

export async function sendPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

export async function changePassword(newPassword: string): Promise<void> {
  if (!auth.currentUser) throw new Error("No authenticated user");
  await updatePassword(auth.currentUser, newPassword);
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(usersCol(), uid));
  return snap.exists() ? snap.data() : null;
}

export interface CreateEmployeeInput {
  email: string;
  tempPassword: string;
  fullName: string;
  employeeId: string;
  phone: string;
  departmentId: string | null;
  designationId: string | null;
  joiningDate: string;
  salary: number | null;
}

/**
 * Admin-only: creates the Firebase Auth account and Firestore profile for a
 * new employee via the `createEmployee` Cloud Function (Admin SDK). Using a
 * callable — rather than `createUserWithEmailAndPassword` on the client —
 * avoids hijacking the calling admin's own signed-in session, which is what
 * the client SDK would otherwise do.
 */
export async function createEmployeeAccount(input: CreateEmployeeInput): Promise<{ uid: string }> {
  const call = httpsCallable<CreateEmployeeInput, { uid: string }>(functions, "createEmployee");
  const result = await call(input);
  return result.data;
}

export { serverTimestamp, createUserWithEmailAndPassword };

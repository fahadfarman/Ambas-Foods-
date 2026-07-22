import * as admin from "firebase-admin";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { onSchedule } from "firebase-functions/v2/scheduler";

admin.initializeApp();
const db = admin.firestore();

async function assertIsAdmin(uid: string | undefined): Promise<void> {
  if (!uid) throw new HttpsError("unauthenticated", "Sign in required.");
  const snap = await db.collection("users").doc(uid).get();
  if (!snap.exists || snap.data()?.role !== "admin") {
    throw new HttpsError("permission-denied", "Admin role required.");
  }
}

/**
 * Admin-only: creates a Firebase Auth account plus the matching Firestore
 * `users/{uid}` profile for a new employee. Runs under the Admin SDK so it
 * does not disturb the calling admin's own client session (a limitation of
 * `createUserWithEmailAndPassword` on the client SDK).
 */
export const createEmployee = onCall(async (request) => {
  await assertIsAdmin(request.auth?.uid);

  const { email, tempPassword, fullName, employeeId, phone, departmentId, designationId, joiningDate, salary } =
    request.data ?? {};

  if (!email || !tempPassword || !fullName || !employeeId) {
    throw new HttpsError("invalid-argument", "email, tempPassword, fullName, and employeeId are required.");
  }

  const userRecord = await admin.auth().createUser({
    email,
    password: tempPassword,
    displayName: fullName,
  });

  await admin.auth().setCustomUserClaims(userRecord.uid, { role: "employee" });

  const now = new Date().toISOString();
  await db
    .collection("users")
    .doc(userRecord.uid)
    .set({
      id: userRecord.uid,
      employeeId,
      fullName,
      email,
      phone: phone ?? "",
      role: "employee",
      departmentId: departmentId ?? null,
      designationId: designationId ?? null,
      profilePhotoUrl: null,
      joiningDate: joiningDate ?? now.slice(0, 10),
      salary: salary ?? null,
      employmentStatus: "active",
      fcmTokens: [],
      trustedDeviceIds: [],
      biometricEnabled: false,
      languagePreference: "en",
      createdAt: now,
      updatedAt: now,
    });

  return { uid: userRecord.uid };
});

/**
 * Delivers a push notification whenever a `notifications/{id}` document is
 * created — personal (targetUserId set) or broadcast (targetUserId null,
 * optionally scoped to targetDepartmentId).
 */
export const sendPushOnNotificationCreate = onDocumentCreated("notifications/{notificationId}", async (event) => {
  const notification = event.data?.data();
  if (!notification) return;

  let tokens: string[] = [];

  if (notification.targetUserId) {
    const userSnap = await db.collection("users").doc(notification.targetUserId).get();
    tokens = userSnap.data()?.fcmTokens ?? [];
  } else {
    let usersQuery = db.collection("users").where("employmentStatus", "==", "active");
    if (notification.targetDepartmentId) {
      usersQuery = usersQuery.where("departmentId", "==", notification.targetDepartmentId);
    }
    const usersSnap = await usersQuery.get();
    tokens = usersSnap.docs.flatMap((d) => d.data().fcmTokens ?? []);
  }

  if (tokens.length === 0) return;

  await admin.messaging().sendEachForMulticast({
    tokens,
    notification: { title: notification.title, body: notification.body },
    data: notification.data ?? {},
  });
});

/**
 * Runs at 8pm Asia/Karachi daily: any active employee without an attendance
 * record for today (no check-in, no approved leave, not a holiday) is
 * marked absent. Mirrors the client-side `markAbsentees` helper used for
 * on-demand admin corrections, but this is the source of truth for the
 * automatic end-of-day sweep.
 */
export const dailyAbsenteeSweep = onSchedule(
  { schedule: "0 20 * * *", timeZone: "Asia/Karachi" },
  async () => {
    const today = new Date().toISOString().slice(0, 10);

    const holidaySnap = await db.collection("holidays").where("date", "==", today).where("published", "==", true).get();
    if (!holidaySnap.empty) return;

    const [usersSnap, attendanceSnap] = await Promise.all([
      db.collection("users").where("role", "==", "employee").where("employmentStatus", "==", "active").get(),
      db.collection("attendance").where("date", "==", today).get(),
    ]);

    const recordedEmployeeIds = new Set(attendanceSnap.docs.map((d) => d.data().employeeId));
    const batch = db.batch();
    const now = new Date().toISOString();

    for (const userDoc of usersSnap.docs) {
      const employeeId = userDoc.data().employeeId;
      if (recordedEmployeeIds.has(employeeId)) continue;

      const ref = db.collection("attendance").doc(`${employeeId}_${today}`);
      batch.set(ref, {
        id: `${employeeId}_${today}`,
        employeeId,
        userId: userDoc.id,
        date: today,
        status: "absent",
        checkIn: null,
        checkOut: null,
        workingHours: null,
        overtimeHours: null,
        isLate: false,
        isEarlyLeave: false,
        isManualEntry: true,
        manualEntryReason: "Auto-marked absent by daily sweep (no check-in recorded)",
        editedBy: null,
        editedAt: null,
        createdAt: now,
        updatedAt: now,
      });
    }

    await batch.commit();
  }
);

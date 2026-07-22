/**
 * One-time / repeatable seed script for a fresh Ambas Foods Firebase
 * project: reference data (departments, designations, office settings,
 * attendance rules, holidays, a welcome announcement) plus one admin and
 * one sample employee account.
 *
 * Usage:
 *   1. Download a service account key from Firebase Console > Project
 *      Settings > Service Accounts, save it as `scripts/serviceAccountKey.json`
 *      (already gitignored).
 *   2. npm run seed
 */
import * as admin from "firebase-admin";
// eslint-disable-next-line @typescript-eslint/no-var-requires
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();
const auth = admin.auth();

async function upsert(collection: string, id: string, data: Record<string, unknown>) {
  await db.collection(collection).doc(id).set(data, { merge: true });
}

async function ensureUser(email: string, password: string, displayName: string): Promise<string> {
  try {
    const existing = await auth.getUserByEmail(email);
    return existing.uid;
  } catch {
    const created = await auth.createUser({ email, password, displayName });
    return created.uid;
  }
}

async function main() {
  const now = new Date().toISOString();

  console.log("Seeding departments & designations...");
  await upsert("departments", "dept-operations", { id: "dept-operations", name: "Operations", description: null, headOfDepartmentId: null, createdAt: now });
  await upsert("departments", "dept-sales", { id: "dept-sales", name: "Sales & Retail", description: null, headOfDepartmentId: null, createdAt: now });
  await upsert("departments", "dept-warehouse", { id: "dept-warehouse", name: "Warehouse & Logistics", description: null, headOfDepartmentId: null, createdAt: now });
  await upsert("departments", "dept-hr", { id: "dept-hr", name: "Human Resources", description: null, headOfDepartmentId: null, createdAt: now });

  await upsert("designations", "des-manager", { id: "des-manager", title: "Branch Manager", departmentId: "dept-operations", createdAt: now });
  await upsert("designations", "des-cashier", { id: "des-cashier", title: "Cashier", departmentId: "dept-sales", createdAt: now });
  await upsert("designations", "des-stock", { id: "des-stock", title: "Stock Associate", departmentId: "dept-warehouse", createdAt: now });
  await upsert("designations", "des-hr-officer", { id: "des-hr-officer", title: "HR Officer", departmentId: "dept-hr", createdAt: now });

  console.log("Seeding office settings & attendance rules...");
  await upsert("officeSettings", "default", {
    id: "default",
    officeName: "Ambas Foods - Abbottabad Office",
    latitude: 34.1463,
    longitude: 73.2117,
    geofenceRadiusMeters: 200,
    gpsVerificationEnabled: true,
    startTime: "09:00",
    endTime: "17:00",
    gracePeriodMinutes: 15,
    lunchBreakMinutes: 60,
    weekendDays: [0],
    updatedAt: now,
  });

  await upsert("attendanceRules", "default", {
    id: "default",
    lateEntryGraceMinutes: 15,
    halfDayThresholdHours: 4,
    fullDayRequiredHours: 8,
    absentAfterMinutesLate: 240,
    overtimeStartsAfterHours: 8,
    overtimeMultiplier: 1.5,
    updatedAt: now,
  });

  console.log("Seeding holidays...");
  await upsert("holidays", "holiday-independence-day", {
    id: "holiday-independence-day",
    title: "Pakistan Independence Day",
    date: `${new Date().getFullYear()}-08-14`,
    type: "public",
    description: null,
    published: true,
    createdAt: now,
  });
  await upsert("holidays", "holiday-eid-milad", {
    id: "holiday-eid-milad",
    title: "Eid Milad-un-Nabi",
    date: `${new Date().getFullYear()}-09-16`,
    type: "public",
    description: null,
    published: true,
    createdAt: now,
  });

  console.log("Creating admin account (admin@ambasfoods.com / ChangeMe123!)...");
  const adminUid = await ensureUser("admin@ambasfoods.com", "ChangeMe123!", "Ambas Foods Admin");
  await auth.setCustomUserClaims(adminUid, { role: "admin" });
  await upsert("users", adminUid, {
    id: adminUid,
    employeeId: "AMB-ADMIN",
    fullName: "Ambas Foods Admin",
    email: "admin@ambasfoods.com",
    phone: "+92 300 0000000",
    role: "admin",
    departmentId: "dept-hr",
    designationId: "des-hr-officer",
    profilePhotoUrl: null,
    joiningDate: now.slice(0, 10),
    salary: null,
    employmentStatus: "active",
    fcmTokens: [],
    trustedDeviceIds: [],
    biometricEnabled: false,
    languagePreference: "en",
    createdAt: now,
    updatedAt: now,
  });

  console.log("Creating sample employee account (employee@ambasfoods.com / ChangeMe123!)...");
  const employeeUid = await ensureUser("employee@ambasfoods.com", "ChangeMe123!", "Sample Employee");
  await auth.setCustomUserClaims(employeeUid, { role: "employee" });
  await upsert("users", employeeUid, {
    id: employeeUid,
    employeeId: "AMB-0001",
    fullName: "Sample Employee",
    email: "employee@ambasfoods.com",
    phone: "+92 300 1111111",
    role: "employee",
    departmentId: "dept-sales",
    designationId: "des-cashier",
    profilePhotoUrl: null,
    joiningDate: now.slice(0, 10),
    salary: 45000,
    employmentStatus: "active",
    fcmTokens: [],
    trustedDeviceIds: [],
    biometricEnabled: false,
    languagePreference: "en",
    createdAt: now,
    updatedAt: now,
  });

  console.log("Seeding a welcome announcement...");
  await db.collection("announcements").add({
    title: "Welcome to Ambas Foods Attendance",
    body: "This app replaces manual attendance sheets. Please check in/out daily from the office premises.",
    audience: "all",
    departmentId: null,
    createdBy: adminUid,
    pinned: true,
    createdAt: now,
    updatedAt: now,
  });

  console.log("Seed complete.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });

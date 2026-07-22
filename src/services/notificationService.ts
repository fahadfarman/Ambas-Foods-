import { addDoc, doc, getDocs, limit, orderBy, query, updateDoc, where } from "firebase/firestore";
import { notificationsCol, COLLECTIONS } from "@/services/collections";
import { db } from "@/config/firebase";
import type { AppNotification } from "@/types/models";

type NewNotification = Omit<AppNotification, "id" | "read" | "createdAt">;

export async function createNotification(input: NewNotification): Promise<void> {
  await addDoc(notificationsCol(), {
    ...input,
    read: false,
    createdAt: new Date().toISOString(),
  } as AppNotification);

  // Delivery to devices is handled server-side: a Cloud Function trigger on
  // notifications/{id} reads the target user's fcmTokens (or all users in a
  // department for broadcasts) and calls the FCM Admin SDK. See
  // docs/DEPLOYMENT.md for the `sendPushOnNotificationCreate` function.
}

export async function listNotificationsForUser(userId: string, max = 50): Promise<AppNotification[]> {
  const snap = await getDocs(
    query(
      notificationsCol(),
      where("targetUserId", "in", [userId, null]),
      orderBy("createdAt", "desc"),
      limit(max)
    )
  );
  return snap.docs.map((d) => d.data());
}

export async function markNotificationRead(id: string): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.notifications, id), { read: true });
}

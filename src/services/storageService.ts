import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "@/config/firebase";

async function uriToBlob(uri: string): Promise<Blob> {
  const response = await fetch(uri);
  return response.blob();
}

export async function uploadCheckInSelfie(employeeId: string, dateYmd: string, localUri: string): Promise<string> {
  const blob = await uriToBlob(localUri);
  const path = `attendance-selfies/${employeeId}/${dateYmd}-${Date.now()}.jpg`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, blob, { contentType: "image/jpeg" });
  return getDownloadURL(storageRef);
}

export async function uploadProfilePhoto(uid: string, localUri: string): Promise<string> {
  const blob = await uriToBlob(localUri);
  const storageRef = ref(storage, `profile-photos/${uid}.jpg`);
  await uploadBytes(storageRef, blob, { contentType: "image/jpeg" });
  return getDownloadURL(storageRef);
}

export async function uploadLeaveAttachment(
  employeeId: string,
  leaveRequestId: string,
  localUri: string,
  fileName: string
): Promise<string> {
  const blob = await uriToBlob(localUri);
  const storageRef = ref(storage, `leave-attachments/${employeeId}/${leaveRequestId}/${fileName}`);
  await uploadBytes(storageRef, blob);
  return getDownloadURL(storageRef);
}

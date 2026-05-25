import * as admin from "firebase-admin";
import { logger } from "../lib/logger";

let db: admin.firestore.Firestore | null = null;
let initialized = false;

export function getFirestore(): admin.firestore.Firestore | null {
  if (initialized) return db;
  initialized = true;

  const serviceAccountJson = process.env["FIREBASE_SERVICE_ACCOUNT"];
  const projectId = process.env["FIREBASE_PROJECT_ID"];

  if (!serviceAccountJson && !projectId) {
    logger.warn(
      "Firebase credentials not configured — using in-memory data store",
    );
    return null;
  }

  try {
    if (!admin.apps.length) {
      if (serviceAccountJson) {
        const serviceAccount = JSON.parse(serviceAccountJson) as admin.ServiceAccount;
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
        });
      } else {
        admin.initializeApp({
          credential: admin.credential.applicationDefault(),
          projectId,
        });
      }
    }
    db = admin.firestore();
    logger.info("Firebase Firestore connected");
  } catch (err) {
    logger.error({ err }, "Failed to initialize Firebase — using in-memory data store");
    return null;
  }

  return db;
}

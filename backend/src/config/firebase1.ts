import "dotenv/config";

import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getStorage } from "firebase-admin/storage";

const bucketName = process.env.FIREBASE_STORAGE_BUCKET;

if (!bucketName) {
    throw new Error("FIREBASE_STORAGE_BUCKET is missing");
}

const firebaseApp = initializeApp({
    credential: applicationDefault(),
    storageBucket: bucketName
});

export const bucket = getStorage(firebaseApp).bucket();
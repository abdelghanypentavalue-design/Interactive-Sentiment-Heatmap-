import * as admin from 'firebase-admin';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

let db: admin.firestore.Firestore | null = null;

try {
  const serviceAccountPath = path.join(__dirname, '../firebase-service-account.json');
  
  if (fs.existsSync(serviceAccountPath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    db = admin.firestore();
    console.log("✅ [FIREBASE] Initialized via service account file");
  } else if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    db = admin.firestore();
    console.log("✅ [FIREBASE] Initialized via environment variable");
  } else {
    console.log("ℹ️ [PERSISTENCE] Running in-memory mode. Firebase service account not found.");
  }
} catch (error) {
  console.error("❌ [FIREBASE] Initialization Error:", error);
}

export { db };

export const saveVote = async (questionId: string, vote: any) => {
  if (!db) return;
  try {
    await db.collection('questions').doc(questionId).collection('votes').doc(vote.userId).set({
      ...vote,
      serverTimestamp: admin.firestore.FieldValue.serverTimestamp()
    });
  } catch (error) {
    console.error("Error saving vote to Firestore:", error);
  }
};

export const saveQuestion = async (question: any) => {
  if (!db) return;
  try {
    await db.collection('questions').doc(question.id).set({
      ...question,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
  } catch (error) {
    console.error("Error saving question to Firestore:", error);
  }
};

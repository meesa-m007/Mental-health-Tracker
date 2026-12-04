
import { getFirestore } from 'firebase-admin/firestore';
import { getApps, initializeApp, cert } from 'firebase-admin/app';

let adminDb: ReturnType<typeof getFirestore> | null = null;
let adminInitError: Error | null = null;

function initAdminSdk(): ReturnType<typeof getFirestore> | null {
  if (adminDb) return adminDb;
  if (adminInitError) return null;

  try {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (!projectId || !clientEmail || !privateKey) {
      throw new Error('Firebase Admin credentials are missing');
    }

    if (!getApps().length) {
      initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
    }

    adminDb = getFirestore();
    return adminDb;
  } catch (error) {
    adminInitError = error instanceof Error ? error : new Error(String(error));
    console.warn('Firebase Admin SDK initialization failed:', adminInitError.message);
    return null;
  }
}

function getAdminDb() {
  const db = initAdminSdk();
  if (!db) {
    throw adminInitError || new Error('Firebase Admin SDK not initialized');
  }
  return db;
}

export interface AdminCheckIn {
  check_in_id: string;
  user_id: string;
  log_date: string;
  mood_score: number;
  mood_label: string;
  journal_note?: string;
  sleep_duration_hours: number;
  sleep_quality: string;
  activities: string[];
  created_at: Date | { toDate?: () => Date; toMillis?: () => number };
}

export interface AdminAIInsight {
  insight_id: string;
  user_id: string;
  period_start: string;
  period_end: string;
  summary: string;
  suggestions: string[];
  generated_at: Date;
}

export async function getCheckInsAdmin(userId: string, days = 30): Promise<AdminCheckIn[]> {
  const db = getAdminDb();
  const snapshot = await db.collection('checkIns')
    .where('user_id', '==', userId)
    .get();

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffDate = cutoff.toISOString().split('T')[0];

  return snapshot.docs
    .map(doc => ({ check_in_id: doc.id, ...doc.data() } as AdminCheckIn))
    .filter(item => item.log_date >= cutoffDate)
    .sort((a, b) => b.log_date.localeCompare(a.log_date))
    .slice(0, days);
}

function normalizeToMillis(value: Date | { toDate?: () => Date; toMillis?: () => number } | null | undefined): number {
  if (!value) return 0;
  if (value instanceof Date) return value.getTime();
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (typeof value.toDate === 'function') return value.toDate().getTime();
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

export async function getLatestAIInsightAdmin(userId: string): Promise<AdminAIInsight | null> {
  const db = getAdminDb();
  const snapshot = await db.collection('aiInsights')
    .where('user_id', '==', userId)
    .get();

  if (snapshot.empty) return null;

  const docs = snapshot.docs.sort((a, b) => {
    const aDate = normalizeToMillis(a.data().generated_at);
    const bDate = normalizeToMillis(b.data().generated_at);
    return bDate - aDate;
  });

  const doc = docs[0];
  const data = doc.data();

  return {
    insight_id: doc.id,
    ...data,
    generated_at: data.generated_at?.toDate?.() ?? new Date(normalizeToMillis(data.generated_at) || Date.now()),
  } as AdminAIInsight;
}

export async function saveAIInsightAdmin(
  userId: string,
  insight: Record<string, any>
) {
  const db = getAdminDb();
  const doc = await db.collection('aiInsights').add({
    ...insight,
    user_id: userId,
    generated_at: new Date(),
  });

  return doc.id;
}

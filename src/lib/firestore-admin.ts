
import { getFirestore } from 'firebase-admin/firestore';
import { getApps, initializeApp, cert } from 'firebase-admin/app';

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

if (!getApps().length) {
  if (!projectId || !clientEmail || !privateKey) {
    throw new Error('Firebase Admin credentials are missing');
  }

  initializeApp({
    credential: cert({
      projectId,
      clientEmail,
      privateKey,
    }),
  });
}

const db = getFirestore();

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
  generated_at: Date | { toDate?: () => Date; toMillis?: () => number };
}

export async function getCheckInsAdmin(userId: string, days = 30): Promise<AdminCheckIn[]> {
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

export async function getLatestAIInsightAdmin(userId: string): Promise<AdminAIInsight | null> {
  const snapshot = await db.collection('aiInsights')
    .where('user_id', '==', userId)
    .get();

  if (snapshot.empty) return null;

  const docs = snapshot.docs.sort((a, b) => {
    const aDate = a.data().generated_at?.toMillis?.() ?? 0;
    const bDate = b.data().generated_at?.toMillis?.() ?? 0;
    return bDate - aDate;
  });

  const doc = docs[0];

  return {
    insight_id: doc.id,
    ...doc.data(),
    generated_at: doc.data().generated_at?.toDate?.() ?? new Date(),
  } as AdminAIInsight;
}

export async function saveAIInsightAdmin(
  userId: string,
  insight: Record<string, any>
) {
  const doc = await db.collection('aiInsights').add({
    ...insight,
    user_id: userId,
    generated_at: new Date(),
  });

  return doc.id;
}

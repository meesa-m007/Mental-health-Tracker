'use client';

import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  addDoc,
  serverTimestamp,
  Timestamp,
  doc,
  getDoc,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import type { CheckIn, AIInsight, SupportResource, UserProfile } from './types';
import { sanitizeForFirestore } from './utils';

// Check-ins
export async function saveCheckIn(userId: string, checkIn: Omit<CheckIn, 'check_in_id' | 'created_at' | 'user_id'>) {
  const checkInsRef = collection(db, 'checkIns');
  const docRef = await addDoc(checkInsRef, sanitizeForFirestore({
    ...checkIn,
    user_id: userId,
    created_at: serverTimestamp(),
  }));
  return docRef.id;
}

export async function getCheckIns(userId: string, days: number = 30): Promise<CheckIn[]> {
  const checkInsRef = collection(db, 'checkIns');

  // Query only by user_id, then filter/sort/limit in TypeScript
  const q = query(
    checkInsRef,
    where('user_id', '==', userId)
  );

  const snapshot = await getDocs(q);
  const allCheckIns = snapshot.docs.map(doc => ({
    check_in_id: doc.id,
    ...doc.data(),
    created_at: doc.data().created_at?.toDate?.() || new Date(),
  })) as CheckIn[];

  // Calculate cutoff date
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  const cutoffStr = cutoffDate.toISOString().split('T')[0];

  // Filter by log_date >= cutoff, sort by log_date descending, limit to days
  return allCheckIns
    .filter(c => c.log_date >= cutoffStr)
    .sort((a, b) => b.log_date.localeCompare(a.log_date))
    .slice(0, days);
}

export async function getCheckInForDate(userId: string, date: string): Promise<CheckIn | null> {
  const checkInsRef = collection(db, 'checkIns');
  const q = query(
    checkInsRef,
    where('user_id', '==', userId),
    where('log_date', '==', date),
    limit(1)
  );

  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  return {
    check_in_id: doc.id,
    ...doc.data(),
    created_at: doc.data().created_at?.toDate?.() || new Date(),
  } as CheckIn;
}

// AI Insights
export async function saveAIInsight(userId: string, insight: Omit<AIInsight, 'insight_id' | 'generated_at' | 'user_id'>) {
  const insightsRef = collection(db, 'aiInsights');
  const docRef = await addDoc(insightsRef, {
    ...insight,
    user_id: userId,
    generated_at: serverTimestamp(),
  });
  return docRef.id;
}

export async function getLatestAIInsight(userId: string): Promise<AIInsight | null> {
  const insightsRef = collection(db, 'aiInsights');
  const q = query(
    insightsRef,
    where('user_id', '==', userId),
    orderBy('generated_at', 'desc'),
    limit(1)
  );

  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  return {
    insight_id: doc.id,
    ...doc.data(),
    generated_at: doc.data().generated_at?.toDate?.() || new Date(),
  } as AIInsight;
}

// Support Resources
export async function getSupportResources(region?: string): Promise<SupportResource[]> {
  const resourcesRef = collection(db, 'supportResources');
  // Simple query - only filter by is_verified to avoid composite index requirements
  const q = query(resourcesRef, where('is_verified', '==', true));

  const snapshot = await getDocs(q);
  let resources = snapshot.docs.map(doc => ({
    resource_id: doc.id,
    ...doc.data(),
  })) as SupportResource[];

  // Filter by region in TypeScript if provided
  if (region) {
    resources = resources.filter(r => r.region === region);
  }

  // Sort by category then name in TypeScript
  resources.sort((a, b) => {
    const catCompare = a.category.localeCompare(b.category);
    if (catCompare !== 0) return catCompare;
    return a.name.localeCompare(b.name);
  });

  return resources;
}

// User Profile
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const userRef = doc(db, 'users', userId);
  const snapshot = await getDoc(userRef);
  if (!snapshot.exists()) return null;
  return { user_id: snapshot.id, ...snapshot.data() } as UserProfile;
}

export async function createUserProfile(userId: string, data: Omit<UserProfile, 'user_id' | 'created_at' | 'updated_at'>) {
  const userRef = doc(db, 'users', userId);
  await setDoc(userRef, {
    ...data,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  });
}
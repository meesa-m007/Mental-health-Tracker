import { NextRequest, NextResponse } from 'next/server';
import {
  getCheckInsAdmin,
  saveAIInsightAdmin,
  getLatestAIInsightAdmin,
  type AdminCheckIn,
  type AdminAIInsight,
} from '@/lib/firestore-admin';
import { getAuth } from 'firebase-admin/auth';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
// Client-side fallback
import { getCheckIns } from '@/lib/firestore';

function toMillis(date: Date | { toDate?: () => Date; toMillis?: () => number } | null | undefined): number {
  if (!date) return 0;
  if (date instanceof Date) return date.getTime();
  if (typeof date.toMillis === 'function') return date.toMillis();
  if (typeof date.toDate === 'function') return date.toDate().getTime();
  if (typeof date === 'number') return date;
  if (typeof date === 'string') {
    const parsed = Date.parse(date);
    return isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

// Initialize Firebase Admin if not already done (for server-side token verification)
if (!getApps().length) {
  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  // Only initialize admin if we have service account credentials
  if (projectId && clientEmail && privateKey) {
    initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
  }
}

const adminAuth = getApps().length > 0 ? getAuth() : null;

async function verifyAuth(request: NextRequest): Promise<string | null> {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.split('Bearer ')[1];

  // Try admin SDK first if available
  if (adminAuth) {
    try {
      const decodedToken = await adminAuth.verifyIdToken(token);
      return decodedToken.uid;
    } catch {
      // Fall through to client-side verification
    }
  }

  // Fallback: decode token without verification (for development)
  // In production, you should always verify with admin SDK
  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
    return payload.user_id || payload.uid;
  } catch {
    return null;
  }
}

// AI Insight generation using server-side AI service
async function generateAIInsight(checkIns: AdminCheckIn[], userId: string) {
  const recentCheckIns = checkIns.slice(0, 30); // Last 30 entries

  if (recentCheckIns.length < 3) {
    return {
      summary: 'Keep logging daily check-ins to unlock personalized insights.',
      suggestions: [
        'Aim for at least 3 check-ins per week to see patterns.',
        'Consistent tracking helps identify what affects your mood most.',
      ],
    };
  }

  // Calculate basic patterns server-side
  const moodScores = recentCheckIns.map(c => c.mood_score).filter(Boolean);
  const sleepHours = recentCheckIns.map(c => c.sleep_duration_hours).filter(Boolean);
  const activities = recentCheckIns.flatMap(c => c.activities || []);

  const avgMood = moodScores.reduce((a, b) => a + b, 0) / moodScores.length;
  const avgSleep = sleepHours.reduce((a, b) => a + b, 0) / sleepHours.length;

  // Activity frequency
  const activityCounts: Record<string, number> = {};
  activities.forEach(a => { activityCounts[a] = (activityCounts[a] || 0) + 1; });
  const topActivities = Object.entries(activityCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 3)
    .map(([name]) => name);

  // Simple pattern detection
  const lowMoodDays = recentCheckIns.filter(c => c.mood_score <= 2).length;
  const lowSleepDays = recentCheckIns.filter(c => c.sleep_duration_hours < 6).length;
  const poorSleepDays = recentCheckIns.filter(c => c.sleep_quality === 'Poor').length;

  let summary = '';
  const suggestions: string[] = [];

  // Mood trend analysis
  // recentCheckIns is sorted newest-first, so moodScores[0] is newest, moodScores[last] is oldest
  const midpoint = Math.floor(moodScores.length / 2);
  const newerMood = moodScores.slice(0, midpoint);
  const olderMood = moodScores.slice(midpoint);
  const newerAvg = newerMood.reduce((a, b) => a + b, 0) / newerMood.length;
  const olderAvg = olderMood.reduce((a, b) => a + b, 0) / olderMood.length;

  if (newerAvg > olderAvg + 0.3) {
    summary += 'Your mood has been improving recently. ';
  } else if (newerAvg < olderAvg - 0.3) {
    summary += 'Your mood has dipped recently. ';
    suggestions.push('Consider what changed in your routine and prioritize rest.');
  } else {
    summary += `Your average mood is ${avgMood.toFixed(1)}/5. `;
  }

  // Sleep correlation
  if (lowSleepDays / recentCheckIns.length > 0.3) {
    summary += 'You\'re frequently getting under 6 hours of sleep. ';
    suggestions.push('Try to get 7-9 hours of sleep — it strongly impacts mood stability.');
  } else if (poorSleepDays / recentCheckIns.length > 0.3) {
    summary += 'Sleep quality has been poor on several days. ';
    suggestions.push('A consistent bedtime routine can improve sleep quality.');
  }

  // Activity insights
  if (topActivities.length > 0) {
    summary += `Your top activities: ${topActivities.join(', ')}. `;
  }

  // Default suggestions if none generated
  if (suggestions.length === 0) {
    suggestions.push(
      'Keep up the consistent tracking — patterns emerge over time.',
      'Consider adding a brief walk or stretch to your daily routine.',
      'Stay hydrated and limit late-day caffeine for better sleep.'
    );
  }

  // Try to enhance with AI service if configured (with timeout)
  const aiApiKey = process.env.AI_SERVICE_API_KEY;
  if (aiApiKey && aiApiKey !== 'process.env.AI_SERVICE_API_KEY') {
    try {
      const prompt = `As a supportive wellness coach, provide a brief (2-3 sentences) encouraging summary and 3 actionable self-care suggestions based on this anonymized data:
- Average mood: ${avgMood.toFixed(1)}/5
- Average sleep: ${avgSleep.toFixed(1)} hours
- Low mood days: ${lowMoodDays}/${recentCheckIns.length}
- Low sleep days (<6h): ${lowSleepDays}/${recentCheckIns.length}
- Top activities: ${topActivities.join(', ') || 'none logged'}
Return JSON: { "summary": "...", "suggestions": ["...", "...", "..."] }`;

      // Add timeout to prevent 502 from hanging external request
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000); // 8s timeout

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${aiApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [
            { role: 'system', content: 'You are a supportive wellness coach. Keep responses concise, encouraging, and actionable.' },
            { role: 'user', content: prompt }
          ],
          max_tokens: 300,
          temperature: 0.7,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        const aiResult = JSON.parse(data.choices[0].message.content);
        return aiResult;
      }
    } catch {
      // Fall back to rule-based insights if AI fails (timeout, network, parse error, etc.)
    }
  }

  return { summary, suggestions: suggestions.slice(0, 3) };
}

// Fallback insight for when everything else fails
function getFallbackInsight(checkIns: AdminCheckIn[]): { summary: string; suggestions: string[] } {
  if (checkIns.length === 0) {
    return {
      summary: 'Welcome to brainexe! Start your first check-in to begin tracking your mood and sleep patterns.',
      suggestions: [
        'Complete a daily check-in to unlock personalized insights.',
        'Track your mood, sleep, and activities consistently.',
        'Patterns emerge over time with regular logging.',
      ],
    };
  }

  if (checkIns.length < 3) {
    return {
      summary: `You've completed ${checkIns.length} check-in${checkIns.length === 1 ? '' : 's'}. Keep going to unlock personalized insights.`,
      suggestions: [
        'Aim for at least 3 check-ins per week to see patterns.',
        'Consistent tracking helps identify what affects your mood most.',
        'Try logging at the same time each day for best results.',
      ],
    };
  }

  const moodScores = checkIns.map(c => c.mood_score).filter(Boolean);
  const avgMood = moodScores.reduce((a, b) => a + b, 0) / moodScores.length;

  return {
    summary: `Your average mood over ${checkIns.length} days is ${avgMood.toFixed(1)}/5. Patterns will become clearer with more data.`,
    suggestions: [
      'Keep up the consistent tracking — patterns emerge over time.',
      'Consider adding a brief walk or stretch to your daily routine.',
      'Stay hydrated and limit late-day caffeine for better sleep.',
    ],
  };
}

export async function GET(request: NextRequest) {
  let userId: string | null = null;
  try {
    userId = await verifyAuth(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check for existing recent insight
    const existing = await getLatestAIInsightAdmin(userId);
    if (existing) {
      const insightAge = Date.now() - toMillis(existing.generated_at);
      // Return cached insight if less than 24 hours old (and valid date)
      if (insightAge > 0 && insightAge < 24 * 60 * 60 * 1000) {
        return NextResponse.json({
          summary: existing.summary,
          suggestions: existing.suggestions,
          generated_at: existing.generated_at,
          cached: true,
        });
      }
    }

    // Generate new insight
    let checkIns: AdminCheckIn[] = [];
    try {
      checkIns = await getCheckInsAdmin(userId, 30);
    } catch (adminError) {
      console.warn('Admin SDK failed, falling back to client SDK:', adminError);
      checkIns = await getCheckIns(userId, 30);
    }

    const insight = await generateAIInsight(checkIns, userId);

    // Save new insight
    try {
      await saveAIInsightAdmin(userId, {
        period_start: checkIns.length > 0 ? checkIns[checkIns.length - 1].log_date : new Date().toISOString().split('T')[0],
        period_end: checkIns.length > 0 ? checkIns[0].log_date : new Date().toISOString().split('T')[0],
        summary: insight.summary,
        suggestions: insight.suggestions,
      });
    } catch (saveError) {
      console.warn('Failed to save AI insight (non-blocking):', saveError);
    }

    return NextResponse.json({
      summary: insight.summary,
      suggestions: insight.suggestions,
      generated_at: new Date().toISOString(),
      cached: false,
    });
  } catch (error: any) {
    console.error('AI Insight error:', error);

    // Try to provide a fallback insight even on error
    try {
      if (userId) {
        let checkIns: AdminCheckIn[] = [];
        try {
          checkIns = await getCheckInsAdmin(userId, 30);
        } catch (adminError) {
          console.warn('Admin SDK failed in fallback, falling back to client SDK:', adminError);
          checkIns = await getCheckIns(userId, 30);
        }
        const fallback = getFallbackInsight(checkIns);
        return NextResponse.json({
          summary: fallback.summary,
          suggestions: fallback.suggestions,
          generated_at: new Date().toISOString(),
          cached: false,
          fallback: true,
        });
      }
    } catch (fallbackError) {
      console.error('Fallback insight failed:', fallbackError);
    }

    return NextResponse.json(
      { error: 'Failed to generate insight' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  // Force regenerate insight
  let userId: string | null = null;
  try {
    userId = await verifyAuth(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let checkIns: AdminCheckIn[] = [];
    try {
      checkIns = await getCheckInsAdmin(userId, 30);
    } catch (adminError) {
      console.warn('Admin SDK failed, falling back to client SDK:', adminError);
      checkIns = await getCheckIns(userId, 30);
    }

    const insight = await generateAIInsight(checkIns, userId);

    try {
      await saveAIInsightAdmin(userId, {
        period_start: checkIns.length > 0 ? checkIns[checkIns.length - 1].log_date : new Date().toISOString().split('T')[0],
        period_end: checkIns.length > 0 ? checkIns[0].log_date : new Date().toISOString().split('T')[0],
        summary: insight.summary,
        suggestions: insight.suggestions,
      });
    } catch (saveError) {
      console.warn('Failed to save AI insight (non-blocking):', saveError);
    }

    return NextResponse.json({
      summary: insight.summary,
      suggestions: insight.suggestions,
      generated_at: new Date().toISOString(),
      cached: false,
    });
  } catch (error: any) {
    console.error('AI Insight error:', error);

    // Try to provide a fallback insight even on error
    try {
      if (userId) {
        let checkIns: AdminCheckIn[] = [];
        try {
          checkIns = await getCheckInsAdmin(userId, 30);
        } catch (adminError) {
          console.warn('Admin SDK failed in fallback, falling back to client SDK:', adminError);
          checkIns = await getCheckIns(userId, 30);
        }
        const fallback = getFallbackInsight(checkIns);
        return NextResponse.json({
          summary: fallback.summary,
          suggestions: fallback.suggestions,
          generated_at: new Date().toISOString(),
          cached: false,
          fallback: true,
        });
      }
    } catch (fallbackError) {
      console.error('Fallback insight failed:', fallbackError);
    }

    return NextResponse.json(
      { error: 'Failed to generate insight' },
      { status: 500 }
    );
  }
}

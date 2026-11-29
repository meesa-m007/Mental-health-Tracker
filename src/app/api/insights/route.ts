import { NextRequest, NextResponse } from 'next/server';
import { getCheckIns } from '@/lib/firestore';
import { saveAIInsight, getLatestAIInsight } from '@/lib/firestore';
import { getAuth } from 'firebase-admin/auth';
import { initializeApp, getApps, cert } from 'firebase-admin/app';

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
async function generateAIInsight(checkIns: any[], userId: string) {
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
  const firstHalfMood = moodScores.slice(0, Math.floor(moodScores.length / 2));
  const secondHalfMood = moodScores.slice(Math.floor(moodScores.length / 2));
  const firstAvg = firstHalfMood.reduce((a, b) => a + b, 0) / firstHalfMood.length;
  const secondAvg = secondHalfMood.reduce((a, b) => a + b, 0) / secondHalfMood.length;

  if (secondAvg > firstAvg + 0.3) {
    summary += 'Your mood has been improving recently. ';
  } else if (secondAvg < firstAvg - 0.3) {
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

  // Try to enhance with AI service if configured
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
      });

      if (response.ok) {
        const data = await response.json();
        const aiResult = JSON.parse(data.choices[0].message.content);
        return aiResult;
      }
    } catch {
      // Fall back to rule-based insights if AI fails
    }
  }

  return { summary, suggestions: suggestions.slice(0, 3) };
}

export async function GET(request: NextRequest) {
  try {
    const userId = await verifyAuth(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check for existing recent insight
    const existing = await getLatestAIInsight(userId);
    if (existing) {
      const insightAge = Date.now() - new Date(existing.generated_at).getTime();
      // Return cached insight if less than 24 hours old
      if (insightAge < 24 * 60 * 60 * 1000) {
        return NextResponse.json({
          summary: existing.summary,
          suggestions: existing.suggestions,
          generated_at: existing.generated_at,
          cached: true,
        });
      }
    }

    // Generate new insight
    const checkIns = await getCheckIns(userId, 30);
    const insight = await generateAIInsight(checkIns, userId);

    // Save new insight
    await saveAIInsight(userId, {
      period_start: checkIns[checkIns.length - 1]?.log_date || new Date().toISOString().split('T')[0],
      period_end: checkIns[0]?.log_date || new Date().toISOString().split('T')[0],
      summary: insight.summary,
      suggestions: insight.suggestions,
    });

    return NextResponse.json({
      summary: insight.summary,
      suggestions: insight.suggestions,
      generated_at: new Date().toISOString(),
      cached: false,
    });
  } catch (error: any) {
    console.error('AI Insight error:', error);
    return NextResponse.json(
      { error: 'Failed to generate insight' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  // Force regenerate insight
  try {
    const userId = await verifyAuth(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const checkIns = await getCheckIns(userId, 30);
    const insight = await generateAIInsight(checkIns, userId);

    await saveAIInsight(userId, {
      period_start: checkIns[checkIns.length - 1]?.log_date || new Date().toISOString().split('T')[0],
      period_end: checkIns[0]?.log_date || new Date().toISOString().split('T')[0],
      summary: insight.summary,
      suggestions: insight.suggestions,
    });

    return NextResponse.json({
      summary: insight.summary,
      suggestions: insight.suggestions,
      generated_at: new Date().toISOString(),
      cached: false,
    });
  } catch (error: any) {
    console.error('AI Insight error:', error);
    return NextResponse.json(
      { error: 'Failed to generate insight' },
      { status: 500 }
    );
  }
}

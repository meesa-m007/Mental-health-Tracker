'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCheckIns } from '@/lib/firestore';
import type { CheckIn } from '@/lib/types';
import { TrendChart } from '@/components/TrendChart';
import { Calendar, TrendingUp, Brain, AlertCircle, Lightbulb, RefreshCw } from 'lucide-react';

interface AIInsight {
  summary: string;
  suggestions: string[];
  generated_at: string;
  cached?: boolean;
}

export default function DashboardPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState<7 | 30>(7);
  const [insight, setInsight] = useState<AIInsight | null>(null);
  const [insightLoading, setInsightLoading] = useState(false);
  const [insightError, setInsightError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      loadCheckIns();
      loadInsight();
    }
  }, [user, period]);

  const loadCheckIns = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getCheckIns(user.uid, period);
      setCheckIns(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const loadInsight = async () => {
    if (!user) return;
    setInsightLoading(true);
    setInsightError('');
    try {
      const token = await user.getIdToken();
      const response = await fetch('/api/insights', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setInsight(data);
      } else {
        setInsightError('Unable to load insights');
      }
    } catch {
      setInsightError('Unable to load insights');
    } finally {
      setInsightLoading(false);
    }
  };

  const refreshInsight = async () => {
    if (!user) return;
    setInsightLoading(true);
    setInsightError('');
    try {
      const token = await user.getIdToken();
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setInsight(data);
      } else {
        setInsightError('Unable to refresh insights');
      }
    } catch {
      setInsightError('Unable to refresh insights');
    } finally {
      setInsightLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];
  const todayCheckIn = checkIns.find(c => c.log_date === today);

  // Compute simple stats
  const avgMood = checkIns.length
    ? (checkIns.reduce((sum, c) => sum + c.mood_score, 0) / checkIns.length).toFixed(1)
    : '—';
  const avgSleep = checkIns.length
    ? (checkIns.reduce((sum, c) => sum + c.sleep_duration_hours, 0) / checkIns.length).toFixed(1)
    : '—';
  const streak = checkIns.length;

  if (authLoading) return <div className="flex justify-center py-12">Loading...</div>;
  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b pb-4">
        <h1 className="text-2xl font-light">Dashboard</h1>
        <button
          onClick={logout}
          className="px-4 py-2 border rounded text-red-500 border-red-200 hover:bg-red-50 text-sm"
        >
          Logout
        </button>
      </div>

      {/* Today's status */}
      <div className="bg-white border rounded-lg p-4">
        <div className="flex items-center gap-3 mb-3">
          <Calendar size={20} className="text-gray-400" />
          <span className="text-gray-600">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </span>
        </div>
        {todayCheckIn ? (
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: `#2563eb` }}></span>
              Mood: {todayCheckIn.mood_label} ({todayCheckIn.mood_score}/5)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: `#7c3aed` }}></span>
              Sleep: {todayCheckIn.sleep_duration_hours}h ({todayCheckIn.sleep_quality})
            </span>
            {todayCheckIn.activities.length > 0 && (
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: `#22c55e` }}></span>
                {todayCheckIn.activities.length} activit{todayCheckIn.activities.length === 1 ? 'y' : 'ies'}
              </span>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-3 text-gray-500">
            <AlertCircle size={18} />
            <Link href="/checkin" className="text-blue-500 hover:underline font-medium">
              Complete today&apos;s check-in
            </Link>
          </div>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white border rounded-lg p-4 text-center">
          <div className="text-3xl font-light text-gray-800">{avgMood}</div>
          <div className="text-xs text-gray-500 mt-1">Avg Mood</div>
        </div>
        <div className="bg-white border rounded-lg p-4 text-center">
          <div className="text-3xl font-light text-gray-800">{avgSleep}h</div>
          <div className="text-xs text-gray-500 mt-1">Avg Sleep</div>
        </div>
        <div className="bg-white border rounded-lg p-4 text-center">
          <div className="text-3xl font-light text-gray-800">{streak}</div>
          <div className="text-xs text-gray-500 mt-1">Entries ({period}d)</div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="bg-white border rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-light flex items-center gap-2">
            <Lightbulb size={18} className="text-yellow-500" />
            AI Insights
          </h2>
          <button
            onClick={refreshInsight}
            disabled={insightLoading}
            className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50 transition disabled:opacity-50 flex items-center gap-1"
            aria-label="Refresh insights"
          >
            <RefreshCw size={14} className={insightLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {insightLoading ? (
          <div className="flex justify-center py-6 text-gray-500">
            <RefreshCw size={20} className="animate-spin text-blue-500" />
            <span className="ml-2">Generating insights...</span>
          </div>
        ) : insightError ? (
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded text-yellow-700 flex items-center gap-2">
            <AlertCircle size={18} /> {insightError}
            <button onClick={loadInsight} className="ml-auto text-sm text-yellow-600 hover:underline">Retry</button>
          </div>
        ) : insight ? (
          <div className="space-y-3">
            <p className="text-gray-700 leading-relaxed">{insight.summary}</p>
            {insight.suggestions.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-600">Suggestions:</p>
                <ul className="space-y-1 pl-4">
                  {insight.suggestions.map((suggestion, i) => (
                    <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                      <span className="text-blue-500 mt-0.5">•</span>
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="text-xs text-gray-400 flex items-center gap-1">
              {insight.cached ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  Cached from {new Date(insight.generated_at).toLocaleDateString()}
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  Generated just now
                </>
              )}
            </p>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Lightbulb size={48} className="mx-auto mb-3 text-gray-300" />
            <p>Complete a few check-ins to unlock personalized AI insights.</p>
            <Link href="/checkin" className="mt-4 inline-block text-blue-500 hover:underline">
              Start Check-In
            </Link>
          </div>
        )}
      </div>

      {/* Period selector */}
      <div className="bg-white border rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-light">Mood Trend</h2>
          <div className="flex gap-2" role="radiogroup" aria-label="Time period">
            {[7, 30].map(days => (
              <button
                key={days}
                type="button"
                onClick={() => setPeriod(days as 7 | 30)}
                className={`px-3 py-1.5 rounded text-sm transition ${
                  period === days
                    ? 'bg-blue-500 text-white'
                    : 'bg-white border border-gray-300 text-gray-700 hover:border-blue-300'
                }`}
                aria-pressed={period === days}
              >
                {days} days
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">Loading charts...</div>
        ) : error ? (
          <div className="p-4 bg-red-50 border border-red-200 rounded text-red-700 flex items-center gap-2">
            <AlertCircle size={18} /> {error}
          </div>
        ) : checkIns.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Brain size={48} className="mx-auto mb-3 text-gray-300" />
            <p>No check-in data yet. Complete your first check-in to see trends.</p>
            <Link href="/checkin" className="mt-4 inline-block text-blue-500 hover:underline">
              Start Check-In
            </Link>
          </div>
        ) : (
          <>
            <TrendChart data={checkIns} type="mood" days={period} />
            <TrendChart data={checkIns} type="sleep" days={period} className="mt-6" />
          </>
        )}
      </div>

      {/* Quick actions */}
      <div className="flex gap-3">
        <Link
          href="/checkin"
          className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-medium text-center hover:bg-blue-700 transition"
        >
          Daily Check-In
        </Link>
        <Link
          href="/support"
          className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium text-center hover:bg-gray-50 transition"
        >
          Get Support
        </Link>
      </div>
    </div>
  );
}

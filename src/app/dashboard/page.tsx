'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCheckIns } from '@/lib/firestore';
import type { CheckIn } from '@/lib/types';
import { TrendChart } from '@/components/TrendChart';
import { Calendar, TrendingUp, Brain, AlertCircle, Lightbulb, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { getCalendarDays, formatDateKey, getMoodYellowShade, getMoodTextColor, getDailyQuote, isToday, getTodayDateKey } from '@/lib/utils';

interface AIInsight {
  summary: string;
  suggestions: string[];
  generated_at: string;
  cached?: boolean;
  fallback?: boolean;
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

  // Calendar state
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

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
        // Clear error if we got data (even if fallback)
        if (data && !data.error) {
          setInsightError('');
        }
      } else {
        // Try to get error details from response
        const errorData = await response.json().catch(() => ({}));
        setInsightError(errorData.error || 'Unable to load insights');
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
        // Clear error if we got data (even if fallback)
        if (data && !data.error) {
          setInsightError('');
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        setInsightError(errorData.error || 'Unable to refresh insights');
      }
    } catch {
      setInsightError('Unable to refresh insights');
    } finally {
      setInsightLoading(false);
    }
  };

  const today = getTodayDateKey();
  const todayCheckIn = checkIns.find(c => c.log_date === today);

  // Create a map of check-ins by date for quick lookup
  const checkInMap = new Map(checkIns.map(c => [c.log_date, c]));

  // Compute simple stats
  const avgMood = checkIns.length
    ? (checkIns.reduce((sum, c) => sum + c.mood_score, 0) / checkIns.length).toFixed(1)
    : '—';
  const avgSleep = checkIns.length
    ? (checkIns.reduce((sum, c) => sum + c.sleep_duration_hours, 0) / checkIns.length).toFixed(1)
    : '—';
  const streak = checkIns.length;

  // Calendar navigation
  const prevMonth = () => {
    setCalendarDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1));
    setSelectedDay(null);
  };
  const nextMonth = () => {
    setCalendarDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1));
    setSelectedDay(null);
  };

  const calendarDays = getCalendarDays(calendarDate.getFullYear(), calendarDate.getMonth());
  const monthName = calendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Daily quote
  const dailyQuote = getDailyQuote();

  if (authLoading) return <div className="flex justify-center py-12">Loading...</div>;
  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b pb-4">
        <h1 className="text-2xl font-light">Dashboard</h1>
        <button
          onClick={logout}
          className="px-4 py-2 border rounded text-red-500 border-red-200 hover:bg-red-50 text-sm dark:border-red-900 dark:hover:bg-red-950 dark:text-red-400"
        >
          Logout
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's status */}
          <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-3">
              <Calendar size={20} className="text-gray-400 dark:text-gray-500" />
              <span className="text-gray-600 dark:text-gray-300">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </span>
            </div>
            {todayCheckIn ? (
              <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-300">
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: getMoodYellowShade(todayCheckIn.mood_score) }}></span>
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
              <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
                <AlertCircle size={18} />
                <Link href="/checkin" className="text-blue-500 hover:underline font-medium dark:text-blue-400">
                  Complete today&apos;s check-in
                </Link>
              </div>
            )}
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg p-4 text-center">
              <div className="text-3xl font-light text-gray-800 dark:text-gray-100">{avgMood}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Avg Mood</div>
            </div>
            <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg p-4 text-center">
              <div className="text-3xl font-light text-gray-800 dark:text-gray-100">{avgSleep}h</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Avg Sleep</div>
            </div>
            <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg p-4 text-center">
              <div className="text-3xl font-light text-gray-800 dark:text-gray-100">{streak}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Entries ({period}d)</div>
            </div>
          </div>

          {/* AI Insights */}
          <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-light flex items-center gap-2">
                <Lightbulb size={18} className="text-yellow-500" />
                AI Insights
              </h2>
              <button
                onClick={refreshInsight}
                disabled={insightLoading}
                className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition disabled:opacity-50 flex items-center gap-1"
                aria-label="Refresh insights"
              >
                <RefreshCw size={14} className={insightLoading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>

            {insightLoading ? (
              <div className="flex justify-center py-6 text-gray-500 dark:text-gray-400">
                <RefreshCw size={20} className="animate-spin text-blue-500" />
                <span className="ml-2">Generating insights...</span>
              </div>
            ) : insightError ? (
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded text-yellow-700 dark:text-yellow-300 flex items-center gap-2">
                <AlertCircle size={18} /> {insightError}
                <button onClick={loadInsight} className="ml-auto text-sm text-yellow-600 dark:text-yellow-400 hover:underline">Retry</button>
              </div>
            ) : insight ? (
              <div className="space-y-3">
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{insight.summary}</p>
                {insight.suggestions.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Suggestions:</p>
                    <ul className="space-y-1 pl-4">
                      {insight.suggestions.map((suggestion, i) => (
                        <li key={i} className="text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2">
                          <span className="text-blue-500 mt-0.5">•</span>
                          {suggestion}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <p className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                  {insight.cached ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      Cached from {new Date(insight.generated_at).toLocaleDateString()}
                    </>
                  ) : insight.fallback ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      Using fallback insight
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
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <Lightbulb size={48} className="mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                <p>Complete a few check-ins to unlock personalized AI insights.</p>
                <Link href="/checkin" className="mt-4 inline-block text-blue-500 hover:underline dark:text-blue-400">
                  Start Check-In
                </Link>
              </div>
            )}
          </div>

          {/* Period selector */}
          <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg p-4">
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
                        : 'bg-white border border-gray-300 text-gray-700 hover:border-blue-300 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:border-blue-300'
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
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-red-700 dark:text-red-300 flex items-center gap-2">
                <AlertCircle size={18} /> {error}
              </div>
            ) : checkIns.length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <Brain size={48} className="mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                <p>No check-in data yet. Complete your first check-in to see trends.</p>
                <Link href="/checkin" className="mt-4 inline-block text-blue-500 hover:underline dark:text-blue-400">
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
              className="flex-1 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium text-center hover:bg-gray-50 dark:hover:bg-gray-700 transition"
            >
              Get Support
            </Link>
          </div>
        </div>

        {/* Right column - Calendar and Quote */}
        <div className="space-y-6">
          {/* Mood Calendar */}
          <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-light">{monthName}</h2>
              <div className="flex gap-1">
                <button
                  onClick={prevMonth}
                  className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                  aria-label="Previous month"
                >
                  <ChevronLeft size={18} className="text-gray-600 dark:text-gray-400" />
                </button>
                <button
                  onClick={nextMonth}
                  className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                  aria-label="Next month"
                >
                  <ChevronRight size={18} className="text-gray-600 dark:text-gray-400" />
                </button>
              </div>
            </div>

            {/* Day headers */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center text-xs font-medium text-gray-500 dark:text-gray-400 py-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, index) => {
                if (!day) {
                  return <div key={index} className="aspect-square" />;
                }

                const dateKey = formatDateKey(day);
                const checkIn = checkInMap.get(dateKey);
                const isSelected = selectedDay && formatDateKey(selectedDay) === dateKey;
                const isCurrentMonth = day.getMonth() === calendarDate.getMonth();
                const isTodayDate = isToday(day);

                const bgColor = checkIn
                  ? getMoodYellowShade(checkIn.mood_score)
                  : isCurrentMonth
                    ? 'transparent'
                    : 'transparent';
                const textColor = checkIn
                  ? getMoodTextColor(checkIn.mood_score)
                  : isCurrentMonth
                    ? 'text-gray-800 dark:text-gray-100'
                    : 'text-gray-400 dark:text-gray-500';
                const borderColor = isTodayDate
                  ? 'border-2 border-blue-500'
                  : isSelected
                    ? 'border-2 border-gray-400 dark:border-gray-500'
                    : 'border border-transparent';

                return (
                  <button
                    key={index}
                    onClick={() => setSelectedDay(day)}
                    className={`aspect-square rounded flex flex-col items-center justify-center text-sm font-medium transition ${borderColor} ${textColor}`}
                    style={{
                      backgroundColor: checkIn ? bgColor : undefined,
                      color: checkIn ? textColor : undefined,
                    }}
                    disabled={!checkIn && !isTodayDate}
                    aria-label={checkIn
                      ? `${day.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}: Mood ${checkIn.mood_score}/5 (${checkIn.mood_label})`
                      : day.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                  >
                    <span className="relative z-10">{day.getDate()}</span>
                    {checkIn && (
                      <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: getMoodYellowShade(checkIn.mood_score) }} />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Selected day details */}
            {selectedDay && checkInMap.has(formatDateKey(selectedDay)) && (
              <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded border dark:border-gray-600">
                <p className="text-sm font-medium text-gray-800 dark:text-gray-100 mb-1">
                  {selectedDay.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </p>
                {(() => {
                  const ci = checkInMap.get(formatDateKey(selectedDay))!;
                  return (
                    <div className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                      <p>Mood: <span className="font-medium">{ci.mood_label} ({ci.mood_score}/5)</span></p>
                      <p>Sleep: <span className="font-medium">{ci.sleep_duration_hours}h ({ci.sleep_quality})</span></p>
                      {ci.journal_note && <p>Note: <span className="font-medium">{ci.journal_note}</span></p>}
                      {ci.activities.length > 0 && (
                        <p>Activities: <span className="font-medium">{ci.activities.join(', ')}</span></p>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>

          {/* Daily Quote */}
          <div className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">Daily Reflection</h3>
            <blockquote className="text-gray-700 dark:text-gray-300 italic leading-relaxed">
              &ldquo;{dailyQuote.text}&rdquo;
            </blockquote>
            <footer className="mt-3 text-right text-xs text-gray-400 dark:text-gray-500">
              &mdash; {dailyQuote.author}
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}

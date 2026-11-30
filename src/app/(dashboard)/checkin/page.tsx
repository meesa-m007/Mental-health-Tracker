'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { saveCheckIn, getCheckInForDate } from '@/lib/firestore';
import type { MoodScore, Activity, SleepQuality } from '@/lib/types';
import { MOOD_COLORS, MOOD_LABELS, ACTIVITY_OPTIONS, SLEEP_QUALITY_OPTIONS } from '@/lib/types';
import { Save, AlertCircle, CheckCircle, Moon } from 'lucide-react';
import { getMoodYellowShade, getMoodTextColor, getTodayDateKey } from '@/lib/utils';
import { useIsDark } from '@/lib/hooks';

const TODAY = getTodayDateKey();

export default function CheckInPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const isDark = useIsDark();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [existingCheckIn, setExistingCheckIn] = useState(false);

  // Form state
  const [mood, setMood] = useState<MoodScore>(3);
  const [journal, setJournal] = useState('');
  const [sleepHours, setSleepHours] = useState<number | ''>('');
  const [sleepQuality, setSleepQuality] = useState<SleepQuality>('Average');
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      checkExistingEntry();
    }
  }, [user]);

  const checkExistingEntry = async () => {
    if (!user) return;
    const existing = await getCheckInForDate(user.uid, TODAY);
    if (existing) {
      setExistingCheckIn(true);
      setMood(existing.mood_score as MoodScore);
      setJournal(existing.journal_note || '');
      setSleepHours(existing.sleep_duration_hours === 0 ? '' : existing.sleep_duration_hours);
      setSleepQuality(existing.sleep_quality);
      setActivities(existing.activities as Activity[]);
    }
  };

  const toggleActivity = (activity: Activity) => {
    setActivities(prev => prev.includes(activity)
      ? prev.filter(a => a !== activity)
      : [...prev, activity]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    setError('');

    try {
      await saveCheckIn(user.uid, {
        log_date: TODAY,
        mood_score: mood,
        mood_label: MOOD_LABELS[mood],
        journal_note: journal.trim() || '',
        sleep_duration_hours: sleepHours === '' ? 0 : sleepHours,
        sleep_quality: sleepQuality,
        activities,
      });
      setSaved(true);
      setExistingCheckIn(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to save check-in');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) return <div className="flex justify-center py-12">Loading...</div>;
  if (!user) return null;

  const borderColor = isDark ? 'border-gray-700' : 'border-gray-200';
  const textPrimary = isDark ? 'text-gray-100' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-600';
  const textMuted = isDark ? 'text-gray-500' : 'text-gray-500';
  const inputBg = isDark ? 'bg-gray-700' : 'bg-white';
  const inputBorder = isDark ? 'border-gray-600' : 'border-gray-300';
  const inputText = isDark ? 'text-gray-100' : 'text-gray-900';
  const errorBg = isDark ? 'bg-red-900/20' : 'bg-red-50';
  const errorBorder = isDark ? 'border-red-800' : 'border-red-200';
  const errorText = isDark ? 'text-red-300' : 'text-red-700';
  const successBg = isDark ? 'bg-green-900/20' : 'bg-green-50';
  const successBorder = isDark ? 'border-green-800' : 'border-green-200';
  const successText = isDark ? 'text-green-300' : 'text-green-700';

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <header className={`border-b pb-4 ${borderColor}`}>
        <h1 className={`text-2xl font-light ${textPrimary}`}>Daily Check-In</h1>
        <p className={`${textSecondary} mt-1`}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      </header>

      {error && <div className={`p-4 ${errorBg} border ${errorBorder} rounded ${errorText} flex items-center gap-2`}><AlertCircle size={18} /> {error}</div>}
      {saved && <div className={`p-4 ${successBg} border ${successBorder} rounded ${successText} flex items-center gap-2`}><CheckCircle size={18} /> Check-in saved — you can edit anytime today</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Mood Section */}
        <section className="space-y-3">
          <label className={`block text-sm font-medium ${textPrimary}`}>How are you feeling?</label>
          <p className={`text-xs ${textMuted}`}>Tap a number: 1 = Very Low, 3 = Neutral, 5 = Very Good</p>
          <div className="flex gap-2" role="radiogroup" aria-label="Mood rating">
            {([1, 2, 3, 4, 5] as MoodScore[]).map(score => {
              const isSelected = mood === score;
              const bgColor = isSelected ? getMoodYellowShade(score) : (isDark ? '#1f2937' : '#ffffff');
              const textColor = isSelected ? getMoodTextColor(score) : (isDark ? '#f3f4f6' : '#1f2937');
              const borderColor2 = isSelected ? getMoodYellowShade(score) : (isDark ? '#374151' : '#e5e7eb');
              const hoverBorderColor = isSelected ? getMoodYellowShade(score) : (isDark ? '#4b5563' : '#d1d5db');

              return (
                <button
                  key={score}
                  type="button"
                  onClick={() => setMood(score)}
                  className="flex-1 py-4 rounded-lg border-2 transition-all"
                  style={{
                    backgroundColor: bgColor,
                    color: textColor,
                    borderColor: borderColor2,
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.borderColor = hoverBorderColor;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.borderColor = borderColor2;
                    }
                  }}
                  aria-pressed={isSelected}
                >
                  <span className="block text-2xl font-light">{score}</span>
                  <span className="block text-sm mt-1 opacity-90 font-medium">{MOOD_LABELS[score]}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Journal Section */}
        <section className="space-y-3">
          <label className={`block text-sm font-medium ${textPrimary}`}>Notes (optional)</label>
          <textarea
            value={journal}
            onChange={e => setJournal(e.target.value)}
            rows={3}
            className={`w-full ${inputBorder} rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${inputBg} ${inputText}`}
            placeholder="Anything on your mind? This is private."
          />
        </section>

        {/* Sleep Section */}
        <section className="space-y-3">
          <div className={`flex items-center gap-2 text-sm font-medium ${textSecondary}`}>
            <Moon size={18} className="text-gray-500" />
            Sleep
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className={`block text-sm ${textSecondary}`}>Hours</label>
              <select
                value={sleepHours}
                onChange={e => setSleepHours(e.target.value === '' ? '' : Number(e.target.value))}
                className={`w-full ${inputBorder} rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${inputBg} ${inputText}`}
              >
                <option value="">Not tracked</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(h => (
                  <option key={h} value={h}>{h}h</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className={`block text-sm ${textSecondary}`}>Quality</label>
              <select
                value={sleepQuality}
                onChange={e => setSleepQuality(e.target.value as SleepQuality)}
                className={`w-full ${inputBorder} rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${inputBg} ${inputText}`}
              >
                {SLEEP_QUALITY_OPTIONS.map(q => (
                  <option key={q} value={q}>{q}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Activities Section */}
        <section className="space-y-3">
          <label className={`block text-sm font-medium ${textPrimary}`}>Today&apos;s Activities</label>
          <div className="flex flex-wrap gap-2">
            {ACTIVITY_OPTIONS.map(activity => (
              <button
                key={activity}
                type="button"
                onClick={() => toggleActivity(activity)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                  activities.includes(activity)
                    ? 'bg-blue-500 border-blue-500 text-white'
                    : `${inputBg} ${inputBorder} ${inputText} hover:border-blue-300`
                }`}
              >
                {activity}
              </button>
            ))}
          </div>
        </section>

        {/* Submit */}
        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Save size={18} />
          {saving ? 'Saving...' : existingCheckIn ? 'Update Check-In' : 'Save Check-In'}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500">
        <Link href="/dashboard" className="text-blue-500 hover:underline dark:text-blue-400">← Back to Dashboard</Link>
      </p>
    </div>
  );
}
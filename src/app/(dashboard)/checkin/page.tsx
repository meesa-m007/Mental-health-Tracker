'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { saveCheckIn, getCheckInForDate } from '@/lib/firestore';
import type { MoodScore, Activity, SleepQuality } from '@/lib/types';
import { MOOD_COLORS, MOOD_LABELS, ACTIVITY_OPTIONS, SLEEP_QUALITY_OPTIONS } from '@/lib/types';
import { Save, AlertCircle, CheckCircle, Moon } from 'lucide-react';

const TODAY = new Date().toISOString().split('T')[0];

export default function CheckInPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [existingCheckIn, setExistingCheckIn] = useState(false);

  // Form state
  const [mood, setMood] = useState<MoodScore>(3);
  const [journal, setJournal] = useState('');
  const [sleepHours, setSleepHours] = useState(7);
  const [sleepQuality, setSleepQuality] = useState<SleepQuality>('Average');
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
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
      setSleepHours(existing.sleep_duration_hours);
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
        journal_note: journal || undefined,
        sleep_duration_hours: sleepHours,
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

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <header className="border-b pb-4">
        <h1 className="text-2xl font-light">Daily Check-In</h1>
        <p className="text-gray-600 mt-1">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      </header>

      {error && <div className="p-4 bg-red-50 border border-red-200 rounded text-red-700 flex items-center gap-2"><AlertCircle size={18} /> {error}</div>}
      {saved && <div className="p-4 bg-green-50 border border-green-200 rounded text-green-700 flex items-center gap-2"><CheckCircle size={18} /> Check-in saved successfully</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Mood Section */}
        <section className="space-y-3">
          <label className="block text-sm font-medium">How are you feeling?</label>
          <div className="flex gap-2" role="radiogroup" aria-label="Mood rating">
            {([1, 2, 3, 4, 5] as MoodScore[]).map(score => (
              <button
                key={score}
                type="button"
                onClick={() => setMood(score)}
                className={`flex-1 py-4 rounded-lg border-2 transition-all ${
                  mood === score
                    ? `border-[${MOOD_COLORS[score]}] bg-[${MOOD_COLORS[score]}] text-white`
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
                aria-pressed={mood === score}
              >
                <span className="block text-2xl font-light">{score}</span>
                <span className="block text-xs mt-1 opacity-90">{MOOD_LABELS[score]}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Journal Section */}
        <section className="space-y-3">
          <label className="block text-sm font-medium">Notes (optional)</label>
          <textarea
            value={journal}
            onChange={e => setJournal(e.target.value)}
            rows={3}
            className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Anything on your mind? This is private."
          />
        </section>

        {/* Sleep Section */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Moon size={18} className="text-gray-500" />
            Sleep
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm">Hours</label>
              <select
                value={sleepHours}
                onChange={e => setSleepHours(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(h => (
                  <option key={h} value={h}>{h}h</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm">Quality</label>
              <select
                value={sleepQuality}
                onChange={e => setSleepQuality(e.target.value as SleepQuality)}
                className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
          <label className="block text-sm font-medium">Today&apos;s Activities</label>
          <div className="flex flex-wrap gap-2">
            {ACTIVITY_OPTIONS.map(activity => (
              <button
                key={activity}
                type="button"
                onClick={() => toggleActivity(activity)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                  activities.includes(activity)
                    ? 'bg-blue-500 border-blue-500 text-white'
                    : 'bg-white border-gray-300 text-gray-700 hover:border-blue-300'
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
        <Link href="/dashboard" className="text-blue-500 hover:underline">← Back to Dashboard</Link>
      </p>
    </div>
  );
}
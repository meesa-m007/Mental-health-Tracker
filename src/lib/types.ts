export interface UserProfile {
  user_id: string;
  email: string;
  display_name?: string;
  timezone?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CheckIn {
  check_in_id: string;
  user_id: string;
  log_date: string; // ISO format YYYY-MM-DD
  mood_score: number; // 1-5
  mood_label: string; // 'Very Low' | 'Low' | 'Neutral' | 'Good' | 'Very Good'
  journal_note?: string;
  sleep_duration_hours: number;
  sleep_quality: 'Poor' | 'Average' | 'Good';
  activities: string[];
  created_at: Date;
}

export interface AIInsight {
  insight_id: string;
  user_id: string;
  period_start: string; // ISO date
  period_end: string; // ISO date
  summary: string;
  suggestions: string[];
  generated_at: Date;
}

export interface SupportResource {
  resource_id: string;
  name: string;
  category: string; // 'clinic' | 'counselor' | 'helpline' | 'online'
  region: string;
  contact_info: string;
  phone?: string;
  website_or_link?: string;
  availability?: string;
  notes?: string;
  is_verified: boolean;
}

export type MoodScore = 1 | 2 | 3 | 4 | 5;

export const MOOD_LABELS: Record<MoodScore, string> = {
  1: 'Very Low',
  2: 'Low',
  3: 'Neutral',
  4: 'Good',
  5: 'Very Good',
};

export const MOOD_COLORS: Record<MoodScore, string> = {
  1: '#ef4444',
  2: '#f97316',
  3: '#eab308',
  4: '#22c55e',
  5: '#16a34a',
};

export const ACTIVITY_OPTIONS = [
  'Exercise',
  'Work/Study',
  'Socializing',
  'Screen Time',
  'Reading',
  'Meditation',
  'Outdoors',
  'Creative Hobby',
  'Family Time',
  'Rest',
] as const;

export type Activity = typeof ACTIVITY_OPTIONS[number];

export const SLEEP_QUALITY_OPTIONS = ['Poor', 'Average', 'Good'] as const;
export type SleepQuality = typeof SLEEP_QUALITY_OPTIONS[number];
/**
 * Utility function to sanitize objects for Firestore
 * Removes undefined values and replaces with appropriate defaults
 */
export function sanitizeForFirestore<T extends Record<string, any>>(obj: T): T {
  const sanitized: Record<string, any> = {};

  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined) {
      // Skip undefined values entirely (Firestore doesn't support them)
      continue;
    }

    if (value === null) {
      sanitized[key] = null;
      continue;
    }

    if (Array.isArray(value)) {
      sanitized[key] = value.map(item =>
        typeof item === 'object' && item !== null
          ? sanitizeForFirestore(item)
          : item
      );
      continue;
    }

    if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeForFirestore(value);
      continue;
    }

    sanitized[key] = value;
  }

  return sanitized as T;
}

/**
 * Get yellow shade for mood score (1-5)
 * 1 = lightest yellow, 5 = darkest yellow
 */
export function getMoodYellowShade(score: number): string {
  const shades = [
    '#fef9c3', // 1 - lightest yellow (yellow-100)
    '#fde047', // 2 - light yellow (yellow-300)
    '#eab308', // 3 - yellow (yellow-500)
    '#ca8a04', // 4 - dark yellow (yellow-600)
    '#a16207', // 5 - darker yellow (yellow-700)
  ];
  return shades[Math.min(Math.max(score, 1), 5) - 1];
}

/**
 * Get text color for yellow background (ensures contrast)
 */
export function getMoodTextColor(score: number): string {
  // For lighter yellows (1-3), use dark text; for darker yellows (4-5), use white text
  return score <= 3 ? '#1f2937' : '#ffffff';
}

/**
 * Generate deterministic daily quote based on date
 */
export function getDailyQuote(date: Date = new Date()): { text: string; author: string } {
  const quotes = [
    { text: "Small steps each day create lasting change.", author: "Anonymous" },
    { text: "You don't have to fix everything at once. Just focus on today.", author: "Anonymous" },
    { text: "Rest is not a reward for work. It's a requirement for health.", author: "Anonymous" },
    { text: "Notice how you speak to yourself. Would you speak that way to a friend?", author: "Anonymous" },
    { text: "Progress isn't linear. Some days are just about showing up.", author: "Anonymous" },
    { text: "Your feelings are valid, even when they don't make sense.", author: "Anonymous" },
    { text: "A difficult day doesn't erase the progress you've made.", author: "Anonymous" },
    { text: "Breathing is the only thing you need to do right now. Everything else can wait.", author: "Anonymous" },
    { text: "You're allowed to have needs. You're allowed to ask for help.", author: "Anonymous" },
    { text: "Healing isn't about never struggling again. It's about getting better at navigating it.", author: "Anonymous" },
    { text: "One good choice today is worth more than ten perfect plans for tomorrow.", author: "Anonymous" },
    { text: "You don't need to earn the right to take up space.", author: "Anonymous" },
    { text: "Some days the bravest thing you can do is keep going.", author: "Anonymous" },
    { text: "Your worth isn't measured by your productivity.", author: "Anonymous" },
    { text: "It's okay to not be okay. That's why we track it.", author: "Anonymous" },
    { text: "Gentle consistency beats intense inconsistency every time.", author: "Anonymous" },
    { text: "You are not your thoughts. You're the one noticing them.", author: "Anonymous" },
    { text: "A moment of patience in a moment of anger saves a thousand moments of regret.", author: "Anonymous" },
    { text: "The goal isn't to feel good all the time. It's to feel what's there.", author: "Anonymous" },
    { text: "Tomorrow is a fresh start, but today still matters.", author: "Anonymous" },
  ];

  // Use day of year for deterministic selection
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));

  const index = dayOfYear % quotes.length;
  return quotes[index];
}

/**
 * Generate calendar days for a given month
 */
export function getCalendarDays(year: number, month: number): (Date | null)[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay(); // 0 = Sunday

  const days: (Date | null)[] = [];

  // Add leading nulls for days before the first of the month
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(null);
  }

  // Add actual days
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(new Date(year, month, day));
  }

  return days;
}

/**
 * Check if a date is today
 */
export function isToday(date: Date): boolean {
  const today = new Date();
  return date.getDate() === today.getDate() &&
         date.getMonth() === today.getMonth() &&
         date.getFullYear() === today.getFullYear();
}

/**
 * Format date as YYYY-MM-DD in LOCAL time (not UTC)
 * This prevents date shifting issues across timezones
 */
export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Get today's date as YYYY-MM-DD in LOCAL time
 */
export function getTodayDateKey(): string {
  return formatDateKey(new Date());
}
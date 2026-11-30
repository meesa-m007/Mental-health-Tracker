'use client';

import { useIsDark } from '@/lib/hooks';

export default function PrivacyPage() {
  const isDark = useIsDark();
  const textPrimary = isDark ? 'text-gray-100' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-600';
  const textMuted = isDark ? 'text-gray-500' : 'text-gray-500';
  const borderColor = isDark ? 'border-gray-700' : 'border-gray-200';

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-6">
      <header className={`border-b pb-4 ${borderColor}`}>
        <h1 className={`text-3xl font-light ${textPrimary}`}>Privacy Policy</h1>
        <p className={`${textSecondary} mt-2`}>
          Your privacy is critically important to us. brainexe is designed to ensure your daily check-ins, notes, and mood logs remain safe, private, and under your control.
        </p>
      </header>
      <section className="space-y-2">
        <h2 className={`text-xl font-medium ${textPrimary}`}>Data Collection</h2>
        <p className={`${textSecondary} leading-relaxed`}>
          We only collect information you explicitly provide: daily mood, sleep hours, activity tags, and optional notes. This data is associated with your account and is accessible only by you.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className={`text-xl font-medium ${textPrimary}`}>Data Usage</h2>
        <p className={`${textSecondary} leading-relaxed`}>
          Your logs are used exclusively to render your personal trends dashboard and provide AI-generated wellness observations. We do not sell or share your data with third parties.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className={`text-xl font-medium ${textPrimary}`}>Data Storage</h2>
        <p className={`${textSecondary} leading-relaxed`}>
          Data is stored securely in Firebase (Google Cloud). You can export your data at any time and request deletion of your account and all associated data.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className={`text-xl font-medium ${textPrimary}`}>No Tracking or Ads</h2>
        <p className={`${textSecondary} leading-relaxed`}>
          We do not use analytics, tracking pixels, or advertising. Your activity in the app is not shared with any third party.
        </p>
      </section>
      <p className={`text-sm ${textMuted} border-t pt-4 ${borderColor}`}>
        Last updated: November 2026
      </p>
    </div>
  );
}

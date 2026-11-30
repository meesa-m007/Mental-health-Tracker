'use client';

import { useIsDark } from '@/lib/hooks';

export default function TermsPage() {
  const isDark = useIsDark();
  const textPrimary = isDark ? 'text-gray-100' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-600';
  const textMuted = isDark ? 'text-gray-500' : 'text-gray-500';
  const borderColor = isDark ? 'border-gray-700' : 'border-gray-200';

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-6">
      <header className={`border-b pb-4 ${borderColor}`}>
        <h1 className={`text-3xl font-light ${textPrimary}`}>Terms and Conditions</h1>
        <p className={`${textSecondary} mt-2`}>
          By using brainexe, you agree to these simple terms.
        </p>
      </header>
      <section className="space-y-2">
        <h2 className={`text-xl font-medium ${textPrimary}`}>Not Medical Advice</h2>
        <p className={`${textSecondary} leading-relaxed`}>
          brainexe is a self-tracking tool designed for emotional well-being awareness. It does not provide medical diagnoses or professional therapy. If you are in crisis, please visit our Support Directory or contact local emergency services immediately.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className={`text-xl font-medium ${textPrimary}`}>User Responsibilities</h2>
        <p className={`${textSecondary} leading-relaxed`}>
          You are responsible for maintaining the confidentiality of your login credentials and for all activities under your account.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className={`text-xl font-medium ${textPrimary}`}>No Warranty</h2>
        <p className={`${textSecondary} leading-relaxed`}>
          The app is provided as-is without warranties of any kind. We strive for reliability but cannot guarantee uninterrupted or error-free service.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className={`text-xl font-medium ${textPrimary}`}>Account Termination</h2>
        <p className={`${textSecondary} leading-relaxed`}>
          We may suspend or terminate accounts that violate these terms. You may delete your account at any time from the app settings.
        </p>
      </section>
      <p className={`text-sm ${textMuted} border-t pt-4 ${borderColor}`}>
        Last updated: November 2026
      </p>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';

export default function PrivacyPage() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const checkDark = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    checkDark();
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-4">
      <h1 className="text-3xl font-light text-gray-900 dark:text-gray-100">Privacy Policy</h1>
      <p className="text-gray-600 dark:text-gray-400">
        Your privacy is critically important to us. brainexe is designed to ensure your daily check-ins, notes, and mood logs remain safe, private, and under your control.
      </p>
      <h2 className="text-xl font-medium mt-4 text-gray-900 dark:text-gray-100">Data Collection</h2>
      <p className="text-gray-600 dark:text-gray-400">
        We only collect information you explicitly provide: daily mood, sleep hours, activity tags, and optional notes. This data is associated with your account and is accessible only by you.
      </p>
      <h2 className="text-xl font-medium mt-4 text-gray-900 dark:text-gray-100">Data Usage</h2>
      <p className="text-gray-600 dark:text-gray-400">
        Your logs are used exclusively to render your personal trends dashboard and provide AI-generated wellness observations. We do not sell or share your data with third parties.
      </p>
    </div>
  );
}

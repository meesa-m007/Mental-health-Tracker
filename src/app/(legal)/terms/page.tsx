'use client';

import { useEffect, useState } from 'react';

export default function TermsPage() {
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
      <h1 className="text-3xl font-light text-gray-900 dark:text-gray-100">Terms and Conditions</h1>
      <p className="text-gray-600 dark:text-gray-400">
        By using brainexe, you agree to these simple terms.
      </p>
      <h2 className="text-xl font-medium mt-4 text-gray-900 dark:text-gray-100">Not Medical Advice</h2>
      <p className="text-gray-600 dark:text-gray-400">
        brainexe is a self-tracking tool designed for emotional well-being awareness. It does not provide medical diagnoses or professional therapy. If you are in crisis, please visit our Support Directory or contact local emergency services immediately.
      </p>
      <h2 className="text-xl font-medium mt-4 text-gray-900 dark:text-gray-100">User Responsibilities</h2>
      <p className="text-gray-600 dark:text-gray-400">
        You are responsible for maintaining the confidentiality of your login credentials and for all activities under your account.
      </p>
    </div>
  );
}

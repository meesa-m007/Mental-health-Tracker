'use client';

import { useState, useEffect } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useIsDark } from '@/lib/hooks';

export default function SignUpPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const isDark = useIsDark();
  const router = useRouter();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to sign up');
    }
  };

  const textPrimary = isDark ? 'text-gray-100' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-600';
  const textMuted = isDark ? 'text-gray-500' : 'text-gray-500';
  const inputBg = isDark ? 'bg-gray-700' : 'bg-white';
  const inputBorder = isDark ? 'border-gray-600' : 'border-gray-300';
  const inputText = isDark ? 'text-gray-100' : 'text-gray-900';
  const cardBg = isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200';

  return (
    <div className={`max-w-md mx-auto mt-12 p-6 rounded border ${cardBg}`}>
      <h2 className={`text-2xl mb-4 font-light ${textPrimary}`}>Sign Up</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <form onSubmit={handleSignUp} className="space-y-4">
        <div>
          <label className={`block mb-1 ${textSecondary}`}>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`w-full p-2 rounded ${inputBorder} ${inputBg} ${inputText}`}
            required
          />
        </div>
        <div>
          <label className={`block mb-1 ${textSecondary}`}>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`w-full p-2 rounded ${inputBorder} ${inputBg} ${inputText}`}
            required
          />
          <p className={`text-xs mt-1 ${textMuted}`}>Minimum 6 characters</p>
        </div>
        <button type="submit" className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition">
          Sign Up
        </button>
      </form>
      <p className={`mt-3 text-center ${textSecondary} text-sm`}>
        <Link href="/forgot-password" className="text-blue-500 hover:underline dark:text-blue-400">Forgot password?</Link>
      </p>
      <p className={`mt-2 text-center ${textSecondary}`}>
        Already have an account? <Link href="/login" className="text-blue-500 hover:underline dark:text-blue-400">Log In</Link>
      </p>
    </div>
  );
}

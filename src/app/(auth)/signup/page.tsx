'use client';

import { useState, useEffect } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SignUpPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isDark, setIsDark] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkDark = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    checkDark();
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to sign up');
    }
  };

  return (
    <div className={`max-w-md mx-auto mt-12 p-6 rounded border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
      <h2 className={`text-2xl mb-4 font-light ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>Sign Up</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <form onSubmit={handleSignUp} className="space-y-4">
        <div>
          <label className={`block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`w-full p-2 rounded ${isDark ? 'bg-gray-700 border-gray-600 text-gray-100' : 'border-gray-300'}`}
            required
          />
        </div>
        <div>
          <label className={`block mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`w-full p-2 rounded ${isDark ? 'bg-gray-700 border-gray-600 text-gray-100' : 'border-gray-300'}`}
            required
          />
        </div>
        <button type="submit" className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition">
          Sign Up
        </button>
      </form>
      <p className={`mt-4 text-center ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
        Already have an account? <Link href="/login" className="text-blue-500 hover:underline dark:text-blue-400">Log In</Link>
      </p>
    </div>
  );
}

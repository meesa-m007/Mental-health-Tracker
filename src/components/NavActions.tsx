'use client';

import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';
import { ThemeToggle } from './ThemeToggle';

export function NavActions() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex gap-4 text-sm items-center">
        <div className="w-20 h-8 bg-gray-200 dark:bg-gray-700 animate-pulse rounded" />
        <div className="w-20 h-8 bg-gray-200 dark:bg-gray-700 animate-pulse rounded" />
        <ThemeToggle />
      </div>
    );
  }

  if (user) {
    return (
      <div className="flex gap-4 text-sm items-center">
        <Link href="/support" className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-medium transition">
          Get Support
        </Link>
        <ThemeToggle />
      </div>
    );
  }

  return (
    <div className="flex gap-3 text-sm items-center">
      <Link href="/login" className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-medium transition">
        Log In
      </Link>
      <Link href="/signup" className="px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium transition dark:bg-blue-500 dark:hover:bg-blue-600">
        Sign Up
      </Link>
      <ThemeToggle />
    </div>
  );
}
import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import Link from 'next/link';
import { ThemeProvider } from '@/components/ThemeProvider';
import { NavActions } from '@/components/NavActions';

export const metadata: Metadata = {
  title: 'brainexe — Mental Health Tracker',
  description: 'A simple, distraction-free app to monitor daily mood, sleep, and habits while connecting you with local resources.',
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-50 text-gray-800 dark:bg-gray-900 dark:text-gray-100 flex flex-col justify-between">
        <AuthProvider>
          <ThemeProvider>
            <nav className="p-4 border-b bg-white dark:bg-gray-900 dark:border-gray-700 flex justify-between items-center max-w-4xl w-full mx-auto">
              <Link href="/" className="flex flex-col items-start">
                <span className="font-light text-xl tracking-tight text-gray-900 dark:text-gray-100">brainexe</span>
                <span className="font-light text-sm text-gray-500 dark:text-gray-400 mt-0.5">Mental Health Tracker</span>
              </Link>
              <NavActions />
            </nav>

            <main className="max-w-4xl w-full mx-auto p-4 flex-1">{children}</main>

            <footer className="p-4 border-t text-center text-xs text-gray-400 dark:text-gray-500">
              <div className="flex flex-col sm:flex-row justify-center gap-4 mb-2">
                <Link href="/support" className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200">Get Support</Link>
                <Link href="/privacy" className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200">Privacy</Link>
                <Link href="/terms" className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200">Terms</Link>
              </div>
              &copy; 2026 brainexe. All rights reserved.
            </footer>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
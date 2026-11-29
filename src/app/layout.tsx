import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import Link from 'next/link';
import { ThemeProvider } from '@/components/ThemeProvider';
import { ThemeToggle } from '@/components/ThemeToggle';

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
              <div className="flex gap-4 text-sm items-center">
                <Link href="/support" className="px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium transition dark:bg-blue-500 dark:hover:bg-blue-600">
                  Get Support
                </Link>
                <Link href="/privacy" className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200">Privacy</Link>
                <Link href="/terms" className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200">Terms</Link>
                <ThemeToggle />
              </div>
            </nav>

            <main className="max-w-4xl w-full mx-auto p-4 flex-1">{children}</main>

            <footer className="p-4 border-t text-center text-xs text-gray-400 dark:text-gray-500">
              &copy; 2026 brainexe. All rights reserved.
            </footer>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

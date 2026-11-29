import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Mental Health Tracker',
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
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-800 flex flex-col justify-between">
        <AuthProvider>
          <nav className="p-4 border-b bg-white flex justify-between items-center max-w-4xl w-full mx-auto">
            <Link href="/" className="font-semibold text-lg">Mental Health Tracker</Link>
            <div className="flex gap-4 text-sm items-center">
              <Link href="/support" className="px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium transition">
                Get Support
              </Link>
              <Link href="/privacy" className="text-gray-500 hover:text-gray-800">Privacy</Link>
              <Link href="/terms" className="text-gray-500 hover:text-gray-800">Terms</Link>
            </div>
          </nav>

          <main className="max-w-4xl w-full mx-auto p-4 flex-1">{children}</main>

          <footer className="p-4 border-t text-center text-xs text-gray-400">
            &copy; 2026 Mental Health Tracker. All rights reserved.
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}

import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center">
      <h1 className="text-4xl font-light text-gray-800">Mental Health Tracker</h1>
      <p className="max-w-md text-gray-600">
        A simple, distraction-free app to monitor daily mood, sleep, and habits while connecting you with local resources.
      </p>
      <div className="flex gap-4">
        <Link href="/login" className="px-6 py-2 border rounded border-gray-300 hover:bg-gray-100 transition">
          Log In
        </Link>
        <Link href="/signup" className="px-6 py-2 bg-gray-800 text-white rounded hover:bg-gray-900 transition">
          Get Started
        </Link>
      </div>
    </div>
  );
}

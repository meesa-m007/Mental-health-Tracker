import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <section className="max-w-4xl mx-auto px-4 py-16 sm:py-24 text-center">
        <h1 className="font-light text-4xl sm:text-5xl text-gray-900 dark:text-gray-100 mb-4 tracking-tight">
          brainexe
        </h1>
        <p className="font-light text-xl text-gray-500 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
          A simple, distraction-free app to monitor daily mood, sleep, and habits while connecting you with local resources.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/login" className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 font-medium transition w-full sm:w-auto">
            Log In
          </Link>
          <Link href="/signup" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition w-full sm:w-auto">
            Get Started
          </Link>
        </div>
      </section>

      {/* Why Mental Health Tracker is Important */}
      <section className="max-w-4xl mx-auto px-4 py-12 border-t border-gray-200 dark:border-gray-800">
        <h2 className="font-light text-3xl text-gray-900 dark:text-gray-100 mb-6 text-center">Why Mental Health Tracker is Important</h2>
        <div className="prose max-w-none text-gray-700 dark:text-gray-300">
          <p className="text-lg leading-relaxed mb-4">
            Mental health changes gradually, day by day. Without a simple way to track it, patterns go unnoticed — poor sleep, low mood, skipped activities — until they compound into something harder to manage.
          </p>
          <p className="text-lg leading-relaxed mb-4">
            A daily check-in creates a lightweight record of how you're doing. Over time, that record becomes a map: you can see which days were harder, which habits helped, and how sleep, activity, and mood relate to each other.
          </p>
          <p className="text-lg leading-relaxed">
            brainexe keeps this process simple. No noise, no gamification, no pressure — just a quiet place to note where you are each day, so you can make informed choices about your well-being.
          </p>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-4xl mx-auto px-4 py-12 border-t border-gray-200 dark:border-gray-800">
        <h2 className="font-light text-3xl text-gray-900 dark:text-gray-100 mb-6 text-center">Why Choose brainexe</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <article className="p-4">
            <h3 className="font-medium text-lg text-gray-900 dark:text-gray-100 mb-2">Private by Default</h3>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Your check-ins, notes, and mood logs stay in your account. We do not sell data, show ads, or share anything with third parties.
            </p>
          </article>
          <article className="p-4">
            <h3 className="font-medium text-lg text-gray-900 dark:text-gray-100 mb-2">Calm, Clear Design</h3>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              No clutter, no streaks, no notifications demanding attention. Just the information you need, presented cleanly in both light and dark modes.
            </p>
          </article>
          <article className="p-4">
            <h3 className="font-medium text-lg text-gray-900 dark:text-gray-100 mb-2">Built for Daily Use</h3>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Mood, sleep, and activities in one quick form. A monthly calendar shows your pattern at a glance. AI insights summarize trends without judgment.
            </p>
          </article>
          <article className="p-4">
            <h3 className="font-medium text-lg text-gray-900 dark:text-gray-100 mb-2">Support When You Need It</h3>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              A verified directory of crisis lines, clinics, and online resources is one click away — accessible from the dashboard or the footer on every page.
            </p>
          </article>
          <article className="p-4">
            <h3 className="font-medium text-lg text-gray-900 dark:text-gray-100 mb-2">Works Offline-Ready</h3>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Built on modern web standards. Loads fast, works on any device, and respects your time and attention.
            </p>
          </article>
          <article className="p-4">
            <h3 className="font-medium text-lg text-gray-900 dark:text-gray-100 mb-2">No Lock-In</h3>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              Export your data anytime. Your history belongs to you, not the platform.
            </p>
          </article>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-4xl mx-auto px-4 py-16 text-center border-t border-gray-200 dark:border-gray-800">
        <h2 className="font-light text-2xl text-gray-900 dark:text-gray-100 mb-4">Ready to Start Tracking?</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
          Create your account in seconds. Your first check-in takes less than a minute.
        </p>
        <Link href="/signup" className="inline-block px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition">
          Start Free
        </Link>
      </section>
    </div>
  );
}
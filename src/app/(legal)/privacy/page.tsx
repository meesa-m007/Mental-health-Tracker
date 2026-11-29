export default function PrivacyPage() {
  return (
    <div className="max-w-2xl mx-auto py-8 space-y-4">
      <h1 className="text-3xl font-light">Privacy Policy</h1>
      <p>
        Your privacy is critically important to us. Mental Health Tracker is designed to ensure your daily check-ins, notes, and mood logs remain safe, private, and under your control.
      </p>
      <h2 className="text-xl font-medium mt-4">Data Collection</h2>
      <p>
        We only collect information you explicitly provide: daily mood, sleep hours, activity tags, and optional notes. This data is associated with your account and is accessible only by you.
      </p>
      <h2 className="text-xl font-medium mt-4">Data Usage</h2>
      <p>
        Your logs are used exclusively to render your personal trends dashboard and provide AI-generated wellness observations. We do not sell or share your data with third parties.
      </p>
    </div>
  );
}

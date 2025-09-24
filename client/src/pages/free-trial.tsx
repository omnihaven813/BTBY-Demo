export default function FreeTrialPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white">
      <section className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-3">Free Trial</h1>
        <p className="text-gray-300 mb-6">
          Trial activation and payments are disabled here. Use this page for static marketing copy.
        </p>
        <button
          className="px-6 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          onClick={() => alert("Demo — trial signup disabled")}
        >
          Start Free Trial
        </button>
      </section>
    </main>
  );
}

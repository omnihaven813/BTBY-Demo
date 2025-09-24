export default function BuildPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white">
      <section className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-3">Build</h1>
        <p className="text-gray-300 mb-6">
          Demo build page. This view keeps your layout and copy while disabling any background tasks.
        </p>
        <div className="rounded-xl border border-gray-700 bg-gray-900/60 p-6">
          <p className="text-sm text-gray-400">
            Demo — functionality disabled. Replace this content with static marketing copy or screenshots.
          </p>
        </div>
      </section>
    </main>
  );
}

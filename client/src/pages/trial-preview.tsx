export default function TrialPreviewPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white">
      <section className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-3">Trial Preview</h1>
        <p className="text-gray-300 mb-6">
          Showcase what a trial experience looks like. Interactive gating is disabled.
        </p>
        <div className="rounded-xl border border-gray-700 bg-gray-900/60 p-6">
          <p className="text-sm text-gray-400">Demo preview content goes here.</p>
        </div>
      </section>
    </main>
  );
}

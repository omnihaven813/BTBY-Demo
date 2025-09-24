export default function EpisodesTodayPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white">
      <section className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-3">Episodes Today</h1>
        <p className="text-gray-300 mb-6">
          Showcase today’s featured stories/episodes. Data fetching is disabled in this demo.
        </p>
        <ul className="grid gap-4 sm:grid-cols-2">
          <li className="rounded-xl border border-gray-700 bg-gray-900/60 p-4">Placeholder Episode 1</li>
          <li className="rounded-xl border border-gray-700 bg-gray-900/60 p-4">Placeholder Episode 2</li>
        </ul>
      </section>
    </main>
  );
}

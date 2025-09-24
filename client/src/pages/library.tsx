export default function LibraryPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white">
      <section className="max-w-5xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-3">My Library</h1>
        <p className="text-gray-300 mb-6">
          In production, purchased stories would appear here. This demo shows placeholders only.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-gray-700 bg-gray-900/60 p-4">
              <div className="h-28 rounded bg-gray-800 mb-3" />
              <p className="text-sm text-gray-300">Story #{i + 1}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

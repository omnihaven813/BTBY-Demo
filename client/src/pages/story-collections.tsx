export default function StoryCollectionsPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white">
      <section className="max-w-5xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-3">Story Collections</h1>
        <p className="text-gray-300 mb-6">
          Showcase curated sets or themes. Dynamic data is disabled; below are placeholders.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {["Bedtime Calm", "Daring Adventures", "Kindness & Friends"].map((name) => (
            <div key={name} className="rounded-xl border border-gray-700 bg-gray-900/60 p-4">
              <div className="h-28 rounded bg-gray-800 mb-3" />
              <p className="text-sm text-gray-300">{name}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

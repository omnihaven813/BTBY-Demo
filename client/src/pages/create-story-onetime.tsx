export default function CreateStoryOneTimePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white">
      <section className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-3">Create a One-Time Story</h1>
        <p className="text-gray-300 mb-6">
          This page preserves your copy/CTA layout. Interactive generation is intentionally disabled in this demo.
        </p>
        <button
          className="px-6 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          onClick={() => alert("Demo — story generation disabled")}
        >
          Create My Story
        </button>
      </section>
    </main>
  );
}

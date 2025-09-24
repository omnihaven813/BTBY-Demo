export default function StoryOutputPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <h1 className="text-3xl font-bold text-white">Your Story</h1>
        <p className="text-gray-300 mt-2">Demo placeholder — final story text and images would render here.</p>

        <article className="mt-6 space-y-4 bg-gray-900/60 p-6 rounded-xl border border-gray-700 text-gray-100">
          <p><strong>Chapter 1.</strong> ...</p>
          <p>Lorem ipsum demo text...</p>
        </article>

        <div className="mt-6 flex gap-3">
          <button className="px-4 py-2 rounded border border-gray-600 text-gray-300">Download (Disabled)</button>
          <button className="px-4 py-2 rounded bg-purple-600 text-white" onClick={() => alert("Audio disabled")}>
            Play Audio (Disabled)
          </button>
        </div>
      </div>
    </main>
  );
}

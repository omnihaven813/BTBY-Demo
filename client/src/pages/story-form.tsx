export default function StoryFormPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white">
      <section className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-3">Story Form</h1>
        <p className="text-gray-300 mb-6">
          This is a simplified static form (demo only). Hook it to your new engine later.
        </p>
        <form
          className="rounded-xl border border-gray-700 bg-gray-900/60 p-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            alert("Demo — submit disabled");
          }}
        >
          <div>
            <label className="block text-sm">Child’s Name</label>
            <input className="w-full rounded bg-gray-800 border border-gray-700 p-2" />
          </div>
          <div>
            <label className="block text-sm">Interests</label>
            <textarea className="w-full rounded bg-gray-800 border border-gray-700 p-2 min-h-[100px]" />
          </div>
          <button className="px-4 py-2 rounded bg-purple-600 hover:bg-purple-700">Submit</button>
        </form>
      </section>
    </main>
  );
}

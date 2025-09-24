export default function ContactPage() {
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Demo — form submission disabled");
  };
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      <div className="container mx-auto px-4 py-12 max-w-xl">
        <h1 className="text-3xl font-bold text-white">Contact</h1>
        <form onSubmit={onSubmit} className="mt-6 space-y-3 bg-gray-900/60 p-6 rounded-xl border border-gray-700">
          <input className="w-full bg-gray-800 text-white p-3 rounded" placeholder="Your name" />
          <input className="w-full bg-gray-800 text-white p-3 rounded" placeholder="Email" />
          <textarea className="w-full bg-gray-800 text-white p-3 rounded" placeholder="Message..." />
          <button className="px-5 py-2 rounded bg-purple-600 text-white">Send (Disabled)</button>
        </form>
      </div>
    </main>
  );
}

export default function NotFoundPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white">
      <div className="text-center px-6">
        <h1 className="text-5xl font-extrabold mb-3">404</h1>
        <p className="text-gray-300 mb-6">We couldn’t find that page.</p>
        <a href="/" className="px-6 py-3 rounded-lg bg-purple-600 hover:bg-purple-700 inline-block">Go Home</a>
      </div>
    </main>
  );
}

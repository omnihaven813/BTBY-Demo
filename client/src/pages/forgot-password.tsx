export default function ForgotPasswordPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white">
      <section className="max-w-md mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-3">Forgot Password</h1>
        <p className="text-gray-300 mb-6">
          Account flows are disabled in this demo. Replace with static help text if you want.
        </p>
        <form
          className="rounded-xl border border-gray-700 bg-gray-900/60 p-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            alert("Demo — password reset disabled");
          }}
        >
          <label className="block text-sm">Email</label>
          <input className="w-full rounded bg-gray-800 border border-gray-700 p-2" placeholder="you@example.com" />
          <button className="w-full mt-2 px-4 py-2 rounded bg-purple-600 hover:bg-purple-700">Send Reset Link</button>
        </form>
      </section>
    </main>
  );
}

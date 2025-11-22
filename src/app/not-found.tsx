import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-50 px-4 text-center">
      <div className="rounded-2xl bg-white p-10 shadow-lg shadow-slate-200">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
          404 — Not Found
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Link unavailable</h1>
        <p className="mt-3 text-base text-slate-600">
          The short link you requested does not exist or has been deleted. Try searching from
          the dashboard.
        </p>
        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex items-center rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Back to dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}


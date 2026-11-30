"use client";

export default function Error({ reset }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="mt-2 text-muted">The page could not be loaded. Try again, and if it keeps happening check that the database is running.</p>
      <button type="button" onClick={reset} className="btn-primary mt-4">Try again</button>
    </div>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-muted">The page you asked for does not exist, or the resource has been unpublished.</p>
      <Link href="/resources" className="btn-primary mt-4">Browse resources</Link>
    </div>
  );
}

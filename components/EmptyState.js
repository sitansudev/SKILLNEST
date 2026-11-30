import Link from "next/link";

export default function EmptyState({ title, body, href, action }) {
  return (
    <div className="rounded border border-dashed border-line bg-white p-8 text-center">
      <p className="font-serif text-lg font-semibold">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted">{body}</p>
      {href && <Link href={href} className="btn-secondary mt-4">{action}</Link>}
    </div>
  );
}

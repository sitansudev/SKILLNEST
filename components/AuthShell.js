export default function AuthShell({ title, intro, children, footer }) {
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl font-semibold">{title}</h1>
      {intro && <p className="mt-2 text-sm text-muted">{intro}</p>}
      <div className="mt-6 rounded border border-line bg-white p-6">{children}</div>
      {footer && <p className="mt-4 text-sm text-muted">{footer}</p>}
    </div>
  );
}

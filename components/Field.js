// Labelled input with an accessible error message.
export default function Field({ label, name, error, hint, as = "input", children, ...props }) {
  const id = `f-${name}`;
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;
  const common = { id, name, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy, className: "input", ...props };
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {as === "textarea" && <textarea rows={4} {...common} />}
      {as === "select" && <select {...common}>{children}</select>}
      {as === "input" && <input {...common} />}
      {hint && <p id={`${id}-hint`} className="mt-1 text-sm text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="field-error">{error}</p>}
    </div>
  );
}

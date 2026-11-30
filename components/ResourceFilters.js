import Link from "next/link";
import { DIFFICULTY_LABELS, TYPE_LABELS } from "@/lib/utils";

// Plain GET form: works without JavaScript and keeps filters in the URL.
export default function ResourceFilters({ taxonomy, values }) {
  const branch = taxonomy.find((b) => b.slug === values.branch);
  const subjects = branch ? branch.subjects : taxonomy.flatMap((b) => b.subjects);
  const subject = subjects.find((s) => s.slug === values.subject);
  const topics = subject ? subject.topics : subjects.flatMap((s) => s.topics);
  const select = "input";

  return (
    <form method="get" action="/resources" className="space-y-4" aria-label="Filter resources">
      <div>
        <label htmlFor="q" className="label">Search</label>
        <input id="q" name="q" type="search" defaultValue={values.q} placeholder="Title, description or tag" className="input" />
      </div>
      {[
        ["branch", "Science branch", taxonomy.map((b) => [b.slug, b.name])],
        ["subject", "Subject", subjects.map((s) => [s.slug, s.name])],
        ["topic", "Topic", topics.map((t) => [t.slug, t.name])],
        ["type", "Resource type", Object.entries(TYPE_LABELS)],
        ["difficulty", "Difficulty", Object.entries(DIFFICULTY_LABELS)],
      ].map(([name, label, options]) => (
        <div key={name}>
          <label htmlFor={name} className="label">{label}</label>
          <select id={name} name={name} defaultValue={values[name] ?? ""} className={select}>
            <option value="">All</option>
            {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>
        </div>
      ))}
      <div className="flex gap-2">
        <button type="submit" className="btn-primary">Apply filters</button>
        <Link href="/resources" className="btn-secondary">Clear</Link>
      </div>
    </form>
  );
}

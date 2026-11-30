import Link from "next/link";
import { DIFFICULTY_LABELS, TYPE_LABELS } from "@/lib/utils";

export default function ResourceRow({ resource }) {
  const { topic } = resource;
  return (
    <li className="border-b border-line py-5 first:pt-0">
      <h3 className="text-lg font-semibold leading-snug">
        <Link href={`/resources/${resource.slug}`} className="hover:text-brand">{resource.title}</Link>
      </h3>
      <p className="mt-1 max-w-2xl text-sm text-muted">{resource.description}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
        <span>{topic.subject.branch.name}, {topic.subject.name}</span>
        <span className="badge">{TYPE_LABELS[resource.type]}</span>
        <span className="badge">{DIFFICULTY_LABELS[resource.difficulty]}</span>
      </div>
    </li>
  );
}

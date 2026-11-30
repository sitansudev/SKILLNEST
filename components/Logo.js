import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="font-serif text-2xl font-bold tracking-tight" aria-label="SkillNest home">
      <span className="text-brand">Skill</span>
      <span className="text-white">Nest</span>
    </Link>
  );
}

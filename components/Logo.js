import Link from "next/link";
import Image from "next/image";

export default function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 font-serif text-2xl font-bold tracking-tight" aria-label="SkillNest home">
      <Image src="/skillnest-mark.svg" alt="" width={36} height={36} priority />
      <span><span className="text-blue-400">Skill</span><span className="text-white">Nest</span></span>
    </Link>
  );
}

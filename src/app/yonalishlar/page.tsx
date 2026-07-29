import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { SUBJECT_BLOCKS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Yo‘nalishlar",
};

export const dynamic = "force-dynamic";

export default async function MajorsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; block?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim();
  const block = params.block;

  const majors = await prisma.major.findMany({
    where: {
      ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
      ...(block ? { subjectBlock: block } : {}),
    },
    include: {
      university: { select: { name: true, province: true } },
      scores: { orderBy: { year: "desc" }, take: 1 },
    },
    orderBy: { name: "asc" },
    take: 60,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="mb-8">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight sm:text-4xl">
          Yo‘nalishlar
        </h1>
        <p className="mt-2 text-sm text-black/50 dark:text-white/50">
          Fan bloki va nom bo‘yicha qidiring
        </p>
      </div>

      <form className="mb-8 flex flex-col gap-3 sm:flex-row">
        <input
          name="q"
          defaultValue={q}
          placeholder="Yo‘nalish nomi..."
          className="h-11 flex-1 rounded-2xl border border-black/10 bg-white/80 px-4 text-sm outline-none dark:border-white/10 dark:bg-white/5"
        />
        <select
          name="block"
          defaultValue={block || ""}
          className="h-11 rounded-2xl border border-black/10 bg-white/80 px-4 text-sm dark:border-white/10 dark:bg-white/5"
        >
          <option value="">Barcha fan bloklari</option>
          {SUBJECT_BLOCKS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
        <Button type="submit">Filtrlash</Button>
      </form>

      <div className="space-y-3">
        {majors.map((m) => (
          <div
            key={m.id}
            className="flex flex-col gap-2 rounded-2xl border border-black/5 bg-white/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-white/5"
          >
            <div>
              <p className="font-medium">{m.name}</p>
              <p className="text-sm text-black/50 dark:text-white/50">
                {m.university.name} · {m.university.province} · {m.subjectBlock}
              </p>
            </div>
            <div className="text-sm text-black/60 dark:text-white/60">
              {m.scores[0]
                ? `${m.scores[0].year}: ${m.scores[0].grantScore ?? m.scores[0].contractScore}`
                : "Ball yo‘q"}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 text-center">
        <Link href="/tahlil">
          <Button size="lg">Tahlil qilish</Button>
        </Link>
      </div>
    </div>
  );
}

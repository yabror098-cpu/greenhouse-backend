import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Universitetlar",
};

export const dynamic = "force-dynamic";

export default async function UniversitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; province?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim();
  const province = params.province;

  const universities = await prisma.university.findMany({
    where: {
      ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
      ...(province && province !== "Barchasi" ? { province } : {}),
    },
    include: { _count: { select: { majors: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight sm:text-4xl">
            Universitetlar
          </h1>
          <p className="mt-2 text-sm text-black/50 dark:text-white/50">
            {universities.length} ta oliygoh
          </p>
        </div>
        <form className="flex w-full max-w-md gap-2">
          <input
            name="q"
            defaultValue={q}
            placeholder="Qidirish..."
            className="h-11 flex-1 rounded-2xl border border-black/10 bg-white/80 px-4 text-sm outline-none dark:border-white/10 dark:bg-white/5"
          />
          <Button type="submit">Qidirish</Button>
        </form>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {universities.map((u) => (
          <article
            key={u.id}
            className="overflow-hidden rounded-3xl border border-black/5 bg-white/70 dark:border-white/10 dark:bg-white/5"
          >
            <div
              className="h-36 bg-cover bg-center"
              style={{
                backgroundImage: `url(${u.imageUrl || "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&q=80"})`,
              }}
            />
            <div className="p-5">
              <p className="text-xs text-[#0071E3]">
                {u.type === "DAVLAT" ? "Davlat" : "Xususiy"} · {u.province}
              </p>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
                {u.name}
              </h2>
              <p className="mt-2 line-clamp-2 text-sm text-black/55 dark:text-white/55">
                {u.about}
              </p>
              <p className="mt-3 text-xs text-black/40">
                {u._count.majors} yo‘nalish
              </p>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-12 text-center">
        <Link href="/tahlil">
          <Button size="lg">Mos yo‘nalishni topish</Button>
        </Link>
      </div>
    </div>
  );
}

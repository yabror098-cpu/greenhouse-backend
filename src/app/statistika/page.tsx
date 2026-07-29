import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Statistika",
};

export const dynamic = "force-dynamic";

export default async function StatsPage() {
  const [universities, majors, scores, searches, byProvince, byBlock] =
    await Promise.all([
      prisma.university.count(),
      prisma.major.count(),
      prisma.passingScore.count(),
      prisma.platformStat.findUnique({ where: { id: "main" } }),
      prisma.university.groupBy({
        by: ["province"],
        _count: true,
        orderBy: { _count: { province: "desc" } },
      }),
      prisma.major.groupBy({
        by: ["subjectBlock"],
        _count: true,
        orderBy: { _count: { subjectBlock: "desc" } },
      }),
    ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight sm:text-4xl">
        Statistika
      </h1>
      <p className="mt-2 text-sm text-black/50 dark:text-white/50">
        Platformadagi ochiq ma’lumotlarning qisqa ko‘rinishi
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Universitetlar", universities],
          ["Yo‘nalishlar", majors],
          ["Ball yozuvlari", scores],
          ["Qidiruvlar", searches?.searches ?? 0],
        ].map(([label, value]) => (
          <div
            key={String(label)}
            className="rounded-3xl border border-black/5 bg-white/70 p-6 dark:border-white/10 dark:bg-white/5"
          >
            <p className="text-sm text-black/50">{label}</p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold text-[#0071E3]">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="mb-4 font-semibold">Viloyatlar bo‘yicha</h2>
          <div className="space-y-2">
            {byProvince.map((p) => (
              <div
                key={p.province}
                className="flex items-center justify-between rounded-2xl bg-black/[0.03] px-4 py-3 text-sm dark:bg-white/5"
              >
                <span>{p.province}</span>
                <span className="font-medium text-[#0071E3]">{p._count}</span>
              </div>
            ))}
          </div>
        </section>
        <section>
          <h2 className="mb-4 font-semibold">Fan bloklari bo‘yicha</h2>
          <div className="space-y-2">
            {byBlock.map((b) => (
              <div
                key={b.subjectBlock}
                className="flex items-center justify-between rounded-2xl bg-black/[0.03] px-4 py-3 text-sm dark:bg-white/5"
              >
                <span>{b.subjectBlock}</span>
                <span className="font-medium text-[#0071E3]">{b._count}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

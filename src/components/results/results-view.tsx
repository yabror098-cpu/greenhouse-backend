"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, ArrowDownRight, Minus, MapPin, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { ProgressCircle } from "@/components/ui/progress-circle";
import { ScoreChart } from "@/components/results/score-chart";
import { DetailModal } from "@/components/results/detail-modal";
import { DISCLAIMER } from "@/lib/constants";
import { formatScore } from "@/lib/utils";
import { sortResults } from "@/lib/ai/analyze-client";
import type { AnalysisResultItem, SortOption } from "@/types";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "highest_probability", label: "Eng yuqori ehtimol" },
  { value: "lowest_contract", label: "Eng past kontrakt" },
  { value: "province", label: "Viloyat" },
  { value: "davlat", label: "Davlat" },
  { value: "xususiy", label: "Xususiy" },
  { value: "grant", label: "Grant" },
  { value: "kontrakt", label: "Kontrakt" },
];

function TrendBadge({ trend }: { trend: string }) {
  const Icon =
    trend === "Ko‘tarilgan"
      ? ArrowUpRight
      : trend === "Pasaygan"
        ? ArrowDownRight
        : Minus;
  const color =
    trend === "Ko‘tarilgan"
      ? "text-emerald-600 bg-emerald-500/10"
      : trend === "Pasaygan"
        ? "text-amber-600 bg-amber-500/10"
        : "text-blue-600 bg-blue-500/10";

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${color}`}>
      <Icon className="h-3.5 w-3.5" />
      {trend}
    </span>
  );
}

export function ResultsView() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState<AnalysisResultItem[]>([]);
  const [sort, setSort] = useState<SortOption>("highest_probability");
  const [selected, setSelected] = useState<AnalysisResultItem | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("abituriyent_results");
    if (!raw) {
      toast.error("Avval tahlil formasini to‘ldiring");
      router.replace("/tahlil");
      return;
    }

    // Artificial AI loading feel
    const timer = setTimeout(() => {
      try {
        const parsed = JSON.parse(raw);
        setResults(parsed.results || []);
      } catch {
        toast.error("Natijalarni o‘qib bo‘lmadi");
        router.replace("/tahlil");
      } finally {
        setLoading(false);
      }
    }, 1800);

    return () => clearTimeout(timer);
  }, [router]);

  const sorted = useMemo(() => sortResults(results, sort), [results, sort]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
          className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#0071E3]/10"
        >
          <Sparkles className="h-7 w-7 text-[#0071E3]" />
        </motion.div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="font-[family-name:var(--font-display)] text-xl font-semibold"
        >
          AI tahlil qilmoqda...
        </motion.p>
        <p className="mt-2 text-sm text-black/50 dark:text-white/50">
          Oxirgi yillar o‘tish ballari solishtirilmoqda
        </p>
        <div className="mt-8 h-1 w-48 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
          <motion.div
            className="h-full bg-[#0071E3]"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 1.6, ease: "easeInOut" }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight">
            Tahlil natijalari
          </h1>
          <p className="mt-2 text-sm text-black/50 dark:text-white/50">
            {sorted.length} ta mos yo‘nalish topildi
          </p>
        </div>
        <div className="w-full sm:w-64">
          <Select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            aria-label="Saralash"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <p className="mb-8 rounded-2xl bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
        {DISCLAIMER}
      </p>

      {sorted.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-black/10 px-6 py-16 text-center dark:border-white/10">
          <p className="text-lg font-medium">Mos yo‘nalish topilmadi</p>
          <p className="mt-2 text-sm text-black/50 dark:text-white/50">
            Filtrlarni o‘zgartirib qayta urinib ko‘ring
          </p>
          <Button className="mt-6" onClick={() => router.push("/tahlil")}>
            Qayta tahlil
          </Button>
        </div>
      ) : (
        <div className="grid gap-6">
          <AnimatePresence mode="popLayout">
            {sorted.map((item, index) => (
              <motion.article
                key={item.majorId}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.05, 0.4) }}
                className="rounded-3xl border border-black/5 bg-white/70 p-6 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5"
              >
                <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <TrendBadge trend={item.trend} />
                      <span className="rounded-full bg-black/5 px-2.5 py-1 text-xs dark:bg-white/10">
                        {item.paymentType === "GRANT"
                          ? "Grant"
                          : item.paymentType === "KONTRAKT"
                            ? "Kontrakt"
                            : "Grant / Kontrakt"}
                      </span>
                    </div>
                    <h2 className="mt-3 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight">
                      {item.universityName}
                    </h2>
                    <p className="mt-1 text-[#0071E3] dark:text-[#0A84FF]">
                      {item.majorName}
                    </p>
                    <p className="mt-2 flex items-center gap-1 text-sm text-black/50 dark:text-white/50">
                      <MapPin className="h-3.5 w-3.5" />
                      {item.province}
                    </p>

                    <div className="mt-5 grid grid-cols-5 gap-2 sm:max-w-md">
                      {item.yearlyScores.map((ys) => (
                        <div
                          key={ys.year}
                          className="rounded-xl bg-black/[0.03] px-2 py-2 text-center dark:bg-white/5"
                        >
                          <p className="text-[10px] text-black/40 dark:text-white/40">
                            {ys.year}
                          </p>
                          <p className="text-sm font-medium">
                            {formatScore(ys.score)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-5">
                      <ScoreChart data={item.yearlyScores} />
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-black/70 dark:text-white/70">
                      {item.aiComment}
                    </p>

                    <Button
                      variant="secondary"
                      className="mt-5"
                      onClick={() => setSelected(item)}
                    >
                      Batafsil
                    </Button>
                  </div>

                  <div className="flex shrink-0 flex-col items-center gap-2 lg:w-36">
                    <ProgressCircle
                      value={item.probability}
                      label={item.probabilityLevel}
                    />
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}

      <DetailModal item={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

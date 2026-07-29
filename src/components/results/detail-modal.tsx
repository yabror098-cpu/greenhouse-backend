"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, MapPin, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProgressCircle } from "@/components/ui/progress-circle";
import { ScoreChart } from "@/components/results/score-chart";
import { formatPrice, formatScore } from "@/lib/utils";
import type { AnalysisResultItem } from "@/types";

export function DetailModal({
  item,
  onClose,
}: {
  item: AnalysisResultItem | null;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {item && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 280 }}
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl dark:bg-[#111] sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-title"
          >
            {item.imageUrl && (
              <div
                className="h-48 w-full bg-cover bg-center sm:h-56"
                style={{ backgroundImage: `url(${item.imageUrl})` }}
              />
            )}

            <div className="p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2
                    id="detail-title"
                    className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight"
                  >
                    {item.universityName}
                  </h2>
                  <p className="mt-1 text-[#0071E3] dark:text-[#0A84FF]">
                    {item.majorName}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/10"
                  aria-label="Yopish"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-6 grid gap-8 sm:grid-cols-[1fr_auto]">
                <div className="space-y-5 text-sm leading-relaxed text-black/70 dark:text-white/70">
                  {item.about && (
                    <div>
                      <h3 className="mb-1 font-medium text-foreground">
                        Universitet haqida
                      </h3>
                      <p>{item.about}</p>
                    </div>
                  )}
                  {item.description && (
                    <div>
                      <h3 className="mb-1 font-medium text-foreground">
                        Yo‘nalish tavsifi
                      </h3>
                      <p>{item.description}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-black/40 dark:text-white/40">
                        Kontrakt narxi
                      </p>
                      <p className="font-medium text-foreground">
                        {formatPrice(item.contractPrice)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-black/40 dark:text-white/40">
                        Ta’lim muddati
                      </p>
                      <p className="font-medium text-foreground">
                        {item.durationYears} yil
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-black/40 dark:text-white/40">
                        Viloyat
                      </p>
                      <p className="flex items-center gap-1 font-medium text-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        {item.province}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-black/40 dark:text-white/40">
                        Trend
                      </p>
                      <p className="font-medium text-foreground">{item.trend}</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 font-medium text-foreground">
                      Oxirgi yillar statistikasi
                    </h3>
                    <div className="mb-3 grid grid-cols-5 gap-2">
                      {item.yearlyScores.map((ys) => (
                        <div
                          key={ys.year}
                          className="rounded-xl bg-black/[0.03] px-2 py-2 text-center dark:bg-white/5"
                        >
                          <p className="text-[10px] text-black/40">{ys.year}</p>
                          <p className="font-medium text-foreground">
                            {formatScore(ys.score)}
                          </p>
                        </div>
                      ))}
                    </div>
                    <ScoreChart data={item.yearlyScores} />
                  </div>

                  <div>
                    <h3 className="mb-1 font-medium text-foreground">
                      AI tavsiyasi
                    </h3>
                    <p>{item.aiComment}</p>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    {item.website && (
                      <a href={item.website} target="_blank" rel="noreferrer">
                        <Button variant="secondary" size="sm">
                          Rasmiy sayt
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                      </a>
                    )}
                    {item.mapUrl && (
                      <a href={item.mapUrl} target="_blank" rel="noreferrer">
                        <Button variant="outline" size="sm">
                          Google xarita
                          <MapPin className="h-3.5 w-3.5" />
                        </Button>
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex justify-center sm:pt-2">
                  <ProgressCircle
                    value={item.probability}
                    label={item.probabilityLevel}
                    size={140}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

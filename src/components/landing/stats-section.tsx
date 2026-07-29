"use client";

import { motion } from "framer-motion";

const stats = [
  { label: "Universitetlar", value: "150+" },
  { label: "Yo‘nalishlar", value: "2 000+" },
  { label: "Yillik ma’lumot", value: "5 yil" },
  { label: "Qidiruvlar", value: "12 000+" },
];

export function StatsSection({ searches }: { searches?: number }) {
  const items = stats.map((s) =>
    s.label === "Qidiruvlar" && searches
      ? { ...s, value: new Intl.NumberFormat("uz-UZ").format(searches) + "+" }
      : s
  );

  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="grid grid-cols-2 gap-8 md:grid-cols-4"
      >
        {items.map((item) => (
          <div key={item.label} className="text-center md:text-left">
            <p className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[#0071E3] sm:text-4xl dark:text-[#0A84FF]">
              {item.value}
            </p>
            <p className="mt-2 text-sm text-black/50 dark:text-white/50">
              {item.label}
            </p>
          </div>
        ))}
      </motion.div>
    </section>
  );
}

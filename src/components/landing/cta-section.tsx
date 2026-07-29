"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export function CtaSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55 }}
        className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0071E3] to-[#0055B3] px-8 py-16 text-white sm:px-14"
      >
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="relative max-w-xl">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight sm:text-4xl">
            30 soniyada mos yo‘nalishni toping
          </h2>
          <p className="mt-4 text-white/80">
            Ballaringizni kiriting — sun’iy intellekt oxirgi yillar statistikasi
            asosida eng mos universitetlarni tavsiya qiladi.
          </p>
          <Link href="/tahlil" className="mt-8 inline-block">
            <Button className="bg-white text-[#0071E3] hover:bg-white/90" size="lg">
              Tahlilni boshlash
            </Button>
          </Link>
        </div>
      </motion.div>
    </section>
  );
}

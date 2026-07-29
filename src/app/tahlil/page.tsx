import type { Metadata } from "next";
import { AnalyzeForm } from "@/components/analyze/analyze-form";

export const metadata: Metadata = {
  title: "Tahlil qilish",
  description: "Ballaringizni kiriting va mos universitetlarni toping",
};

export default function AnalyzePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight sm:text-4xl">
          Natijani hisoblash
        </h1>
        <p className="mt-3 text-black/55 dark:text-white/55">
          Ma’lumotlaringizni kiriting — 30 soniyada mos yo‘nalishlar ro‘yxatini oling
        </p>
      </div>
      <AnalyzeForm />
    </div>
  );
}

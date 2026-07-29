import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Biz haqimizda",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight sm:text-4xl">
        Biz haqimizda
      </h1>
      <div className="mt-8 space-y-5 text-base leading-relaxed text-black/70 dark:text-white/70">
        <p>
          <strong className="text-foreground">{APP_NAME}</strong> — O‘zbekiston
          abituriyentlari uchun yaratilgan professional platforma. Maqsadimiz —
          oxirgi yillar o‘tish ballari statistikasi asosida har bir abituriyentga
          mos universitet va yo‘nalishni tez va tushunarli tarzda tavsiya qilish.
        </p>
        <p>
          Platforma sun’iy intellekt uslubidagi tahlil algoritmi orqali trend,
          o‘rtacha ball va foydalanuvchi natijasini solishtirib, kirish ehtimolini
          0–100% oralig‘ida baholaydi.
        </p>
        <p>
          Muhim: foizlar kafolat emas. Bu faqat oldingi yillar statistik
          ma’lumotlariga asoslangan ehtimoliy baho.
        </p>
        <p>
          Kelajakda chatbot, shaxsiy kabinet va mobil ilova qo‘shish uchun
          arxitektura oldindan tayyorlab qo‘yilgan.
        </p>
      </div>
      <Link href="/tahlil" className="mt-10 inline-block">
        <Button size="lg">Tahlilni boshlash</Button>
      </Link>
    </div>
  );
}

import Link from "next/link";
import { APP_NAME } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-black/5 bg-white/40 dark:border-white/10 dark:bg-black/20">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-[family-name:var(--font-display)] text-lg font-semibold">
            {APP_NAME}
          </p>
          <p className="mt-1 max-w-md text-sm text-black/50 dark:text-white/50">
            O‘zbekiston abituriyentlari uchun statistik tahlil asosida universitet
            tavsiyalari.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-black/60 dark:text-white/60">
          <Link href="/universitetlar" className="hover:text-foreground">
            Universitetlar
          </Link>
          <Link href="/yonalishlar" className="hover:text-foreground">
            Yo‘nalishlar
          </Link>
          <Link href="/biz-haqimizda" className="hover:text-foreground">
            Biz haqimizda
          </Link>
          <Link href="/admin" className="hover:text-foreground">
            Admin
          </Link>
        </div>
      </div>
      <div className="border-t border-black/5 px-4 py-4 text-center text-xs text-black/40 dark:border-white/10 dark:text-white/40">
        © {new Date().getFullYear()} {APP_NAME}. Barcha huquqlar himoyalangan.
      </div>
    </footer>
  );
}

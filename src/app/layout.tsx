import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { APP_NAME } from "@/lib/constants";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const display = Sora({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} — Universitet tavsiya platformasi`,
    template: `%s | ${APP_NAME}`,
  },
  description:
    "O‘zbekiston abituriyentlari uchun 5 yillik o‘tish ballari asosida AI yordamida universitet va yo‘nalish tavsiyalari.",
  keywords: [
    "abituriyent",
    "universitet",
    "o‘tish ball",
    "DTM",
    "O‘zbekiston",
    "AI",
  ],
  openGraph: {
    title: APP_NAME,
    description:
      "O‘zingizga mos universitetni sun’iy intellekt yordamida toping",
    locale: "uz_UZ",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uz" suppressHydrationWarning className={`${sans.variable} ${display.variable} h-full`}>
      <body className="min-h-full flex flex-col antialiased">
        <ThemeProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <ToastProvider />
        </ThemeProvider>
      </body>
    </html>
  );
}

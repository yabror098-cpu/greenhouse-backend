import { Hero } from "@/components/landing/hero";
import { StatsSection } from "@/components/landing/stats-section";
import { CtaSection } from "@/components/landing/cta-section";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let searches = 12840;
  try {
    const stat = await prisma.platformStat.findUnique({ where: { id: "main" } });
    if (stat) searches = stat.searches;
  } catch {
    // DB may be unavailable during first boot
  }

  return (
    <>
      <Hero />
      <StatsSection searches={searches} />
      <CtaSection />
    </>
  );
}

import { prisma } from "@/lib/prisma";
import {
  calculateProbability,
  calculateTrend,
  generateAiComment,
} from "@/lib/ai/probability";
import type { AnalysisInput, AnalysisResultItem, SortOption, YearScore } from "@/types";
import type { PaymentType } from "@prisma/client";

function pickScore(
  grant: number | null,
  contract: number | null,
  paymentType: PaymentType,
  preference: string
): number | null {
  if (preference === "GRANT") return grant ?? contract;
  if (preference === "KONTRAKT") return contract ?? grant;
  // FARQI_YOQ — use the more relevant available score (prefer grant if both)
  return grant ?? contract;
}

export async function analyzeAdmission(
  input: AnalysisInput
): Promise<AnalysisResultItem[]> {
  const currentYear = new Date().getFullYear();
  const fromYear = currentYear - input.years;

  const majors = await prisma.major.findMany({
    where: {
      subjectBlock: input.subjectBlock,
      ...(input.educationType
        ? { educationType: input.educationType as never }
        : {}),
      ...(input.province && input.province !== "Barchasi"
        ? { university: { province: input.province } }
        : {}),
      ...(input.paymentType && input.paymentType !== "FARQI_YOQ"
        ? {
            OR: [
              { paymentType: input.paymentType as PaymentType },
              { paymentType: "FARQI_YOQ" },
            ],
          }
        : {}),
    },
    include: {
      university: true,
      scores: {
        where: { year: { gte: fromYear } },
        orderBy: { year: "asc" },
      },
    },
  });

  const results: AnalysisResultItem[] = [];

  for (const major of majors) {
    const yearlyScores: YearScore[] = [];

    for (const s of major.scores) {
      const score = pickScore(
        s.grantScore,
        s.contractScore,
        major.paymentType,
        input.paymentType || "FARQI_YOQ"
      );
      if (score != null) {
        yearlyScores.push({ year: s.year, score });
      }
    }

    if (yearlyScores.length === 0) continue;

    const { trend } = calculateTrend(yearlyScores);
    const { probability, level } = calculateProbability(
      input.score,
      yearlyScores,
      (input.paymentType as "GRANT" | "KONTRAKT" | "FARQI_YOQ") || "FARQI_YOQ"
    );

    const aiComment = generateAiComment({
      probability,
      level,
      trend,
      universityName: major.university.name,
      majorName: major.name,
      years: input.years,
    });

    results.push({
      majorId: major.id,
      universityId: major.universityId,
      universityName: major.university.name,
      majorName: major.name,
      province: major.university.province,
      universityType: major.university.type,
      paymentType: major.paymentType,
      educationType: major.educationType,
      contractPrice: major.contractPrice,
      durationYears: major.durationYears,
      website: major.university.website,
      mapUrl: major.university.mapUrl,
      imageUrl: major.university.imageUrl,
      about: major.university.about,
      description: major.description,
      yearlyScores,
      trend,
      probability,
      probabilityLevel: level,
      aiComment,
      latestScore: yearlyScores[yearlyScores.length - 1].score,
    });
  }

  // Default sort: highest probability first
  results.sort((a, b) => b.probability - a.probability);

  // Log search
  await prisma.searchLog.create({
    data: {
      subjectBlock: input.subjectBlock,
      score: input.score,
      province: input.province,
    },
  });
  await prisma.platformStat.upsert({
    where: { id: "main" },
    update: { searches: { increment: 1 } },
    create: { id: "main", searches: 1 },
  });

  return results;
}

export function sortResults(
  results: AnalysisResultItem[],
  sort: SortOption
): AnalysisResultItem[] {
  const copy = [...results];

  switch (sort) {
    case "highest_probability":
      return copy.sort((a, b) => b.probability - a.probability);
    case "lowest_contract":
      return copy.sort(
        (a, b) => (a.contractPrice ?? Infinity) - (b.contractPrice ?? Infinity)
      );
    case "province":
      return copy.sort((a, b) => a.province.localeCompare(b.province, "uz"));
    case "davlat":
      return copy.filter((r) => r.universityType === "DAVLAT");
    case "xususiy":
      return copy.filter((r) => r.universityType === "XUSUSIY");
    case "grant":
      return copy.filter(
        (r) => r.paymentType === "GRANT" || r.paymentType === "FARQI_YOQ"
      );
    case "kontrakt":
      return copy.filter(
        (r) => r.paymentType === "KONTRAKT" || r.paymentType === "FARQI_YOQ"
      );
    default:
      return copy;
  }
}

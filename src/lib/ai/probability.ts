import type { ProbabilityLevel, TrendLabel, YearScore } from "@/types";

/** Linear regression slope for yearly scores */
export function calculateTrend(scores: YearScore[]): { slope: number; trend: TrendLabel } {
  if (scores.length < 2) {
    return { slope: 0, trend: "Barqaror" };
  }

  const n = scores.length;
  const xs = scores.map((_, i) => i);
  const ys = scores.map((s) => s.score);
  const xMean = xs.reduce((a, b) => a + b, 0) / n;
  const yMean = ys.reduce((a, b) => a + b, 0) / n;

  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - xMean) * (ys[i] - yMean);
    den += (xs[i] - xMean) ** 2;
  }

  const slope = den === 0 ? 0 : num / den;

  if (slope > 0.6) return { slope, trend: "Ko‘tarilgan" };
  if (slope < -0.6) return { slope, trend: "Pasaygan" };
  return { slope, trend: "Barqaror" };
}

/**
 * Probability 0–100 based on applicant score vs historical passing scores.
 * Not a guarantee — statistical estimate only.
 */
export function calculateProbability(
  applicantScore: number,
  yearlyScores: YearScore[],
  paymentPreference: "GRANT" | "KONTRAKT" | "FARQI_YOQ" = "FARQI_YOQ"
): { probability: number; level: ProbabilityLevel } {
  if (yearlyScores.length === 0) {
    return { probability: 0, level: "Past ehtimol" };
  }

  const values = yearlyScores.map((s) => s.score);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const latest = values[values.length - 1];
  const { slope } = calculateTrend(yearlyScores);

  // Predicted next-year threshold
  const predicted = latest + slope;

  // Weighted reference: recent years matter more
  const weighted =
    values.reduce((acc, v, i) => acc + v * (i + 1), 0) /
    values.reduce((acc, _, i) => acc + (i + 1), 0);

  const reference = predicted * 0.45 + weighted * 0.35 + avg * 0.2;

  const diff = applicantScore - reference;

  // Sigmoid-like mapping around the reference score
  let probability = 50 + diff * 3.2;

  // Rising thresholds slightly reduce confidence; falling increases it
  if (slope > 0.6) probability -= Math.min(8, slope * 2);
  if (slope < -0.6) probability += Math.min(8, Math.abs(slope) * 2);

  // Soft preference nudge (grant usually harder)
  if (paymentPreference === "GRANT") probability -= 3;
  if (paymentPreference === "KONTRAKT") probability += 2;

  probability = Math.round(Math.max(3, Math.min(97, probability)));

  let level: ProbabilityLevel = "O‘rta ehtimol";
  if (probability >= 75) level = "Yuqori ehtimol";
  else if (probability < 45) level = "Past ehtimol";

  return { probability, level };
}

export function generateAiComment(params: {
  probability: number;
  level: ProbabilityLevel;
  trend: TrendLabel;
  universityName: string;
  majorName: string;
  years: number;
}): string {
  const { probability, level, trend, universityName, majorName, years } = params;

  const trendText =
    trend === "Ko‘tarilgan"
      ? "o‘tish ballari asta-sekin ko‘tarilib bormoqda"
      : trend === "Pasaygan"
        ? "o‘tish ballari pasayish tendentsiyasiga ega"
        : "o‘tish ballari barqaror saqlangan";

  if (level === "Yuqori ehtimol") {
    return `So‘nggi ${years} yil statistikasi asosida “${universityName}” — “${majorName}” yo‘nalishiga kirish ehtimolingiz yuqori (${probability}%). ${trendText.charAt(0).toUpperCase() + trendText.slice(1)}. Shunga qaramay, bu kafolat emas.`;
  }

  if (level === "O‘rta ehtimol") {
    return `Tahlilga ko‘ra ushbu yo‘nalishda imkoniyatingiz o‘rtacha (${probability}%). ${trendText.charAt(0).toUpperCase() + trendText.slice(1)}. Qo‘shimcha tayyorgarlik natijani yaxshilashi mumkin.`;
  }

  return `Hozirgi ballingiz bilan “${majorName}” yo‘nalishiga kirish ehtimoli pastroq (${probability}%). ${trendText.charAt(0).toUpperCase() + trendText.slice(1)}. Ballarni oshirish yoki boshqa yo‘nalishlarni ko‘rib chiqish tavsiya etiladi.`;
}

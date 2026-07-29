export type TrendLabel = "Ko‘tarilgan" | "Pasaygan" | "Barqaror";

export type ProbabilityLevel = "Yuqori ehtimol" | "O‘rta ehtimol" | "Past ehtimol";

export interface YearScore {
  year: number;
  score: number;
}

export interface AnalysisInput {
  subjectBlock: string;
  score: number;
  province?: string;
  educationType?: string;
  paymentType?: string;
  years: number;
}

export interface AnalysisResultItem {
  majorId: string;
  universityId: string;
  universityName: string;
  majorName: string;
  province: string;
  universityType: "DAVLAT" | "XUSUSIY";
  paymentType: string;
  educationType: string;
  contractPrice: number | null;
  durationYears: number;
  website: string | null;
  mapUrl: string | null;
  imageUrl: string | null;
  about: string | null;
  description: string | null;
  yearlyScores: YearScore[];
  trend: TrendLabel;
  probability: number;
  probabilityLevel: ProbabilityLevel;
  aiComment: string;
  latestScore: number;
}

export type SortOption =
  | "highest_probability"
  | "lowest_contract"
  | "province"
  | "davlat"
  | "xususiy"
  | "grant"
  | "kontrakt";

import type { AnalysisResultItem, SortOption } from "@/types";

/** Client-safe sort (no Prisma) */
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

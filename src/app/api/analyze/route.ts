import { NextRequest, NextResponse } from "next/server";
import { analyzeSchema } from "@/lib/validations";
import { analyzeAdmission } from "@/lib/ai/analyze";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = analyzeSchema.safeParse({
      ...body,
      score: typeof body.score === "string" ? Number(body.score) : body.score,
      years: Number(body.years),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Noto‘g‘ri ma’lumot" },
        { status: 400 }
      );
    }

    const results = await analyzeAdmission(parsed.data);
    return NextResponse.json({ results });
  } catch (error) {
    console.error("[analyze]", error);
    return NextResponse.json(
      { error: "Tahlil jarayonida xatolik yuz berdi" },
      { status: 500 }
    );
  }
}

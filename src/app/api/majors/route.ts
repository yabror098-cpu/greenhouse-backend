import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();
    const subjectBlock = searchParams.get("subjectBlock");
    const province = searchParams.get("province");

    const majors = await prisma.major.findMany({
      where: {
        ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
        ...(subjectBlock ? { subjectBlock } : {}),
        ...(province && province !== "Barchasi"
          ? { university: { province } }
          : {}),
      },
      include: {
        university: {
          select: { id: true, name: true, province: true, type: true },
        },
        scores: { orderBy: { year: "desc" }, take: 1 },
      },
      orderBy: { name: "asc" },
      take: 100,
    });

    return NextResponse.json({ majors });
  } catch (error) {
    console.error("[majors]", error);
    return NextResponse.json({ error: "Xatolik" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();
    const province = searchParams.get("province");
    const type = searchParams.get("type");

    const universities = await prisma.university.findMany({
      where: {
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { majors: { some: { name: { contains: q, mode: "insensitive" } } } },
              ],
            }
          : {}),
        ...(province && province !== "Barchasi" ? { province } : {}),
        ...(type === "DAVLAT" || type === "XUSUSIY" ? { type } : {}),
      },
      include: {
        _count: { select: { majors: true } },
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ universities });
  } catch (error) {
    console.error("[universities]", error);
    return NextResponse.json({ error: "Xatolik" }, { status: 500 });
  }
}

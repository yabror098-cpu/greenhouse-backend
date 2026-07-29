import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const province = searchParams.get("province");

    const [universities, majors] = await Promise.all([
      prisma.university.findMany({
        where: {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            ...(province && province !== "Barchasi" ? [{ province }] : []),
          ],
        },
        take: 10,
        orderBy: { name: "asc" },
      }),
      prisma.major.findMany({
        where: {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            {
              university: {
                name: { contains: q, mode: "insensitive" },
                ...(province && province !== "Barchasi" ? { province } : {}),
              },
            },
          ],
        },
        include: { university: { select: { name: true, province: true } } },
        take: 10,
        orderBy: { name: "asc" },
      }),
    ]);

    return NextResponse.json({ universities, majors });
  } catch (error) {
    console.error("[search]", error);
    return NextResponse.json({ error: "Xatolik" }, { status: 500 });
  }
}

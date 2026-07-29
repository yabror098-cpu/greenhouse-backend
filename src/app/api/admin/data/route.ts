import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { universitySchema, majorSchema, scoreSchema } from "@/lib/validations";

async function guard() {
  try {
    await requireAdmin();
    return null;
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function GET(req: NextRequest) {
  const denied = await guard();
  if (denied) return denied;

  const resource = new URL(req.url).searchParams.get("resource") || "universities";

  if (resource === "universities") {
    const universities = await prisma.university.findMany({
      include: { _count: { select: { majors: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ universities });
  }

  if (resource === "majors") {
    const majors = await prisma.major.findMany({
      include: {
        university: { select: { name: true } },
        _count: { select: { scores: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ majors });
  }

  if (resource === "scores") {
    const scores = await prisma.passingScore.findMany({
      include: {
        major: {
          select: {
            name: true,
            university: { select: { name: true } },
          },
        },
      },
      orderBy: [{ year: "desc" }, { majorId: "asc" }],
      take: 200,
    });
    return NextResponse.json({ scores });
  }

  if (resource === "stats") {
    const [universities, majors, scores, searches, platform] = await Promise.all([
      prisma.university.count(),
      prisma.major.count(),
      prisma.passingScore.count(),
      prisma.searchLog.count(),
      prisma.platformStat.findUnique({ where: { id: "main" } }),
    ]);
    return NextResponse.json({
      universities,
      majors,
      scores,
      searches,
      platformSearches: platform?.searches ?? 0,
    });
  }

  return NextResponse.json({ error: "Unknown resource" }, { status: 400 });
}

export async function POST(req: NextRequest) {
  const denied = await guard();
  if (denied) return denied;

  const body = await req.json();
  const resource = body.resource as string;

  if (resource === "university") {
    const parsed = universitySchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validatsiya xatosi" }, { status: 400 });
    }
    const data = {
      ...parsed.data,
      imageUrl: parsed.data.imageUrl || null,
      website: parsed.data.website || null,
      mapUrl: parsed.data.mapUrl || null,
    };
    const university = await prisma.university.create({ data });
    return NextResponse.json({ university });
  }

  if (resource === "major") {
    const parsed = majorSchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validatsiya xatosi" }, { status: 400 });
    }
    const major = await prisma.major.create({ data: parsed.data });
    return NextResponse.json({ major });
  }

  if (resource === "score") {
    const parsed = scoreSchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validatsiya xatosi" }, { status: 400 });
    }
    const score = await prisma.passingScore.upsert({
      where: {
        majorId_year: {
          majorId: parsed.data.majorId,
          year: parsed.data.year,
        },
      },
      update: {
        grantScore: parsed.data.grantScore,
        contractScore: parsed.data.contractScore,
      },
      create: parsed.data,
    });
    return NextResponse.json({ score });
  }

  return NextResponse.json({ error: "Unknown resource" }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const denied = await guard();
  if (denied) return denied;

  const { searchParams } = new URL(req.url);
  const resource = searchParams.get("resource");
  const id = searchParams.get("id");
  if (!resource || !id) {
    return NextResponse.json({ error: "Parametrlar yetarli emas" }, { status: 400 });
  }

  if (resource === "university") {
    await prisma.university.delete({ where: { id } });
  } else if (resource === "major") {
    await prisma.major.delete({ where: { id } });
  } else if (resource === "score") {
    await prisma.passingScore.delete({ where: { id } });
  } else {
    return NextResponse.json({ error: "Unknown" }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}

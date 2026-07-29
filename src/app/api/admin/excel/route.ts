import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import type { EducationType, PaymentType, UniversityType } from "@prisma/client";

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const majors = await prisma.major.findMany({
    include: {
      university: true,
      scores: { orderBy: { year: "asc" } },
    },
  });

  type ExportRow = {
    Universitet: string;
    Viloyat: string;
    Tur: string;
    Yonalish: string;
    Fan_bloki: string;
    Tolov: string;
    Talim: string;
    Kontrakt: number | "";
    Yil: number | "";
    Grant_ball: number | "";
    Kontrakt_ball: number | "";
  };

  const rows: ExportRow[] = [];
  for (const m of majors) {
    if (m.scores.length === 0) {
      rows.push({
        Universitet: m.university.name,
        Viloyat: m.university.province,
        Tur: m.university.type,
        Yonalish: m.name,
        Fan_bloki: m.subjectBlock,
        Tolov: m.paymentType,
        Talim: m.educationType,
        Kontrakt: m.contractPrice ?? "",
        Yil: "",
        Grant_ball: "",
        Kontrakt_ball: "",
      });
      continue;
    }
    for (const s of m.scores) {
      rows.push({
        Universitet: m.university.name,
        Viloyat: m.university.province,
        Tur: m.university.type,
        Yonalish: m.name,
        Fan_bloki: m.subjectBlock,
        Tolov: m.paymentType,
        Talim: m.educationType,
        Kontrakt: m.contractPrice ?? "",
        Yil: s.year,
        Grant_ball: s.grantScore ?? "",
        Kontrakt_ball: s.contractScore ?? "",
      });
    }
  }

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Ma'lumotlar");
  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="abituriyent-export.xlsx"',
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "Fayl topilmadi" }, { status: 400 });
    }

    const ab = await file.arrayBuffer();
    const wb = XLSX.read(ab, { type: "array" });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);

    let imported = 0;

    for (const row of rows) {
      const uniName = String(row["Universitet"] || "").trim();
      const majorName = String(row["Yonalish"] || "").trim();
      if (!uniName || !majorName) continue;

      const province = String(row["Viloyat"] || "Toshkent shahri");
      const type = (String(row["Tur"] || "DAVLAT").toUpperCase() === "XUSUSIY"
        ? "XUSUSIY"
        : "DAVLAT") as UniversityType;

      let university = await prisma.university.findFirst({
        where: { name: uniName },
      });
      if (!university) {
        university = await prisma.university.create({
          data: { name: uniName, province, type },
        });
      }

      const subjectBlock = String(row["Fan_bloki"] || "Matematika + Fizika");
      const paymentType = (String(row["Tolov"] || "FARQI_YOQ").toUpperCase() as PaymentType);
      const educationType = (String(row["Talim"] || "KUNDUZGI").toUpperCase() as EducationType);
      const contractPrice = row["Kontrakt"] ? Number(row["Kontrakt"]) : undefined;

      let major = await prisma.major.findFirst({
        where: { universityId: university.id, name: majorName },
      });
      if (!major) {
        major = await prisma.major.create({
          data: {
            universityId: university.id,
            name: majorName,
            subjectBlock,
            paymentType: ["GRANT", "KONTRAKT", "FARQI_YOQ"].includes(paymentType)
              ? paymentType
              : "FARQI_YOQ",
            educationType: ["KUNDUZGI", "SIRTQI", "KECHKI", "MASOFAVIY"].includes(
              educationType
            )
              ? educationType
              : "KUNDUZGI",
            contractPrice: Number.isFinite(contractPrice) ? contractPrice : null,
          },
        });
      }

      const year = Number(row["Yil"]);
      if (year) {
        await prisma.passingScore.upsert({
          where: { majorId_year: { majorId: major.id, year } },
          update: {
            grantScore: row["Grant_ball"] ? Number(row["Grant_ball"]) : null,
            contractScore: row["Kontrakt_ball"]
              ? Number(row["Kontrakt_ball"])
              : null,
          },
          create: {
            majorId: major.id,
            year,
            grantScore: row["Grant_ball"] ? Number(row["Grant_ball"]) : null,
            contractScore: row["Kontrakt_ball"]
              ? Number(row["Kontrakt_ball"])
              : null,
          },
        });
      }

      imported++;
    }

    return NextResponse.json({ ok: true, imported });
  } catch (error) {
    console.error("[import]", error);
    return NextResponse.json({ error: "Import xatosi" }, { status: 500 });
  }
}

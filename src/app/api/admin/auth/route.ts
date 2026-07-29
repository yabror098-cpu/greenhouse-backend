import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations";
import { createAdminSession, destroyAdminSession, getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json({ authenticated: !!session, session });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Email yoki parol noto‘g‘ri" }, { status: 400 });
    }

    const admin = await prisma.admin.findUnique({
      where: { email: parsed.data.email },
    });

    if (!admin) {
      return NextResponse.json({ error: "Login yoki parol xato" }, { status: 401 });
    }

    const ok = await bcrypt.compare(parsed.data.password, admin.passwordHash);
    if (!ok) {
      return NextResponse.json({ error: "Login yoki parol xato" }, { status: 401 });
    }

    await createAdminSession(admin.id, admin.email);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[auth]", error);
    return NextResponse.json({ error: "Server xatosi" }, { status: 500 });
  }
}

export async function DELETE() {
  await destroyAdminSession();
  return NextResponse.json({ ok: true });
}

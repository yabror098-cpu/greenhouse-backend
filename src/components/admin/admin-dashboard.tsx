"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { SUBJECT_BLOCKS, PROVINCES, EDUCATION_TYPES, PAYMENT_TYPES } from "@/lib/constants";

type Tab = "overview" | "universities" | "majors" | "scores" | "import";

export function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [universities, setUniversities] = useState<Array<Record<string, unknown>>>([]);
  const [majors, setMajors] = useState<Array<Record<string, unknown>>>([]);
  const [scores, setScores] = useState<Array<Record<string, unknown>>>([]);
  const [ready, setReady] = useState(false);

  async function load(resource: string) {
    const res = await fetch(`/api/admin/data?resource=${resource}`);
    if (res.status === 401) {
      router.replace("/admin");
      return null;
    }
    return res.json();
  }

  useEffect(() => {
    (async () => {
      const auth = await fetch("/api/admin/auth").then((r) => r.json());
      if (!auth.authenticated) {
        router.replace("/admin");
        return;
      }
      const s = await load("stats");
      if (s) setStats(s);
      setReady(true);
    })();
  }, [router]);

  useEffect(() => {
    if (!ready) return;
    (async () => {
      if (tab === "universities") {
        const d = await load("universities");
        if (d) setUniversities(d.universities);
      }
      if (tab === "majors") {
        const [m, u] = await Promise.all([load("majors"), load("universities")]);
        if (m) setMajors(m.majors);
        if (u) setUniversities(u.universities);
      }
      if (tab === "scores") {
        const [s, m] = await Promise.all([load("scores"), load("majors")]);
        if (s) setScores(s.scores);
        if (m) setMajors(m.majors);
      }
      if (tab === "overview") {
        const s = await load("stats");
        if (s) setStats(s);
      }
    })();
  }, [tab, ready]);

  async function logout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin");
  }

  async function addUniversity(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/data", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resource: "university",
        data: {
          name: fd.get("name"),
          province: fd.get("province"),
          type: fd.get("type"),
          website: fd.get("website") || "",
          about: fd.get("about") || "",
        },
      }),
    });
    if (!res.ok) {
      toast.error("Qo‘shib bo‘lmadi");
      return;
    }
    toast.success("Universitet qo‘shildi");
    e.currentTarget.reset();
    const d = await load("universities");
    if (d) setUniversities(d.universities);
  }

  async function addMajor(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/data", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resource: "major",
        data: {
          universityId: fd.get("universityId"),
          name: fd.get("name"),
          subjectBlock: fd.get("subjectBlock"),
          paymentType: fd.get("paymentType"),
          educationType: fd.get("educationType"),
          contractPrice: fd.get("contractPrice")
            ? Number(fd.get("contractPrice"))
            : undefined,
          durationYears: 4,
        },
      }),
    });
    if (!res.ok) {
      toast.error("Qo‘shib bo‘lmadi");
      return;
    }
    toast.success("Yo‘nalish qo‘shildi");
    e.currentTarget.reset();
    const d = await load("majors");
    if (d) setMajors(d.majors);
  }

  async function addScore(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/data", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resource: "score",
        data: {
          majorId: fd.get("majorId"),
          year: Number(fd.get("year")),
          grantScore: fd.get("grantScore")
            ? Number(fd.get("grantScore"))
            : undefined,
          contractScore: fd.get("contractScore")
            ? Number(fd.get("contractScore"))
            : undefined,
        },
      }),
    });
    if (!res.ok) {
      toast.error("Ball qo‘shilmadi");
      return;
    }
    toast.success("Ball saqlandi");
    e.currentTarget.reset();
    const d = await load("scores");
    if (d) setScores(d.scores);
  }

  async function remove(resource: string, id: string) {
    if (!confirm("O‘chirishni tasdiqlaysizmi?")) return;
    const res = await fetch(`/api/admin/data?resource=${resource}&id=${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      toast.error("O‘chirilmadi");
      return;
    }
    toast.success("O‘chirildi");
    setTab((t) => t);
    if (resource === "university") {
      const d = await load("universities");
      if (d) setUniversities(d.universities);
    }
    if (resource === "major") {
      const d = await load("majors");
      if (d) setMajors(d.majors);
    }
    if (resource === "score") {
      const d = await load("scores");
      if (d) setScores(d.scores);
    }
  }

  async function onImport(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/excel", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Import xatosi");
      return;
    }
    toast.success(`${data.imported} qator import qilindi`);
  }

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-black/50">
        Yuklanmoqda...
      </div>
    );
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "Umumiy" },
    { id: "universities", label: "Universitetlar" },
    { id: "majors", label: "Yo‘nalishlar" },
    { id: "scores", label: "Ballar" },
    { id: "import", label: "Excel" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
            Admin panel
          </h1>
          <p className="mt-1 text-sm text-black/50 dark:text-white/50">
            Ma’lumotlar bazasini boshqarish
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/">
            <Button variant="ghost" size="sm">
              Sayt
            </Button>
          </Link>
          <Button variant="secondary" size="sm" onClick={logout}>
            Chiqish
          </Button>
        </div>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-2 text-sm transition ${
              tab === t.id
                ? "bg-[#0071E3] text-white"
                : "bg-black/5 hover:bg-black/10 dark:bg-white/10"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Universitetlar", stats.universities],
            ["Yo‘nalishlar", stats.majors],
            ["Ball yozuvlari", stats.scores],
            ["Qidiruvlar", stats.platformSearches],
          ].map(([label, value]) => (
            <div
              key={String(label)}
              className="rounded-3xl border border-black/5 bg-white/70 p-6 dark:border-white/10 dark:bg-white/5"
            >
              <p className="text-sm text-black/50 dark:text-white/50">{label}</p>
              <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold text-[#0071E3]">
                {value}
              </p>
            </div>
          ))}
        </div>
      )}

      {tab === "universities" && (
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <form onSubmit={addUniversity} className="space-y-4 rounded-3xl border border-black/5 p-6 dark:border-white/10">
            <h2 className="font-semibold">Universitet qo‘shish</h2>
            <div>
              <Label>Nomi</Label>
              <Input name="name" required />
            </div>
            <div>
              <Label>Viloyat</Label>
              <Select name="province" defaultValue="Toshkent shahri">
                {PROVINCES.filter((p) => p !== "Barchasi").map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Turi</Label>
              <Select name="type" defaultValue="DAVLAT">
                <option value="DAVLAT">Davlat</option>
                <option value="XUSUSIY">Xususiy</option>
              </Select>
            </div>
            <div>
              <Label>Sayt</Label>
              <Input name="website" placeholder="https://" />
            </div>
            <div>
              <Label>Haqida</Label>
              <Input name="about" />
            </div>
            <Button type="submit" className="w-full">
              Saqlash
            </Button>
          </form>
          <div className="space-y-3">
            {universities.map((u) => (
              <div
                key={String(u.id)}
                className="flex items-center justify-between rounded-2xl border border-black/5 px-4 py-3 dark:border-white/10"
              >
                <div>
                  <p className="font-medium">{String(u.name)}</p>
                  <p className="text-xs text-black/50">
                    {String(u.province)} · {(u._count as { majors: number })?.majors ?? 0} yo‘nalish
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => remove("university", String(u.id))}
                >
                  O‘chirish
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "majors" && (
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <form onSubmit={addMajor} className="space-y-4 rounded-3xl border border-black/5 p-6 dark:border-white/10">
            <h2 className="font-semibold">Yo‘nalish qo‘shish</h2>
            <div>
              <Label>Universitet</Label>
              <Select name="universityId" required>
                <option value="">Tanlang</option>
                {universities.map((u) => (
                  <option key={String(u.id)} value={String(u.id)}>
                    {String(u.name)}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Nomi</Label>
              <Input name="name" required />
            </div>
            <div>
              <Label>Fan bloki</Label>
              <Select name="subjectBlock" defaultValue={SUBJECT_BLOCKS[0]}>
                {SUBJECT_BLOCKS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>To‘lov</Label>
                <Select name="paymentType" defaultValue="FARQI_YOQ">
                  {PAYMENT_TYPES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Ta’lim</Label>
                <Select name="educationType" defaultValue="KUNDUZGI">
                  {EDUCATION_TYPES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label>Kontrakt (so‘m)</Label>
              <Input name="contractPrice" type="number" />
            </div>
            <Button type="submit" className="w-full">
              Saqlash
            </Button>
          </form>
          <div className="space-y-3">
            {majors.map((m) => (
              <div
                key={String(m.id)}
                className="flex items-center justify-between rounded-2xl border border-black/5 px-4 py-3 dark:border-white/10"
              >
                <div>
                  <p className="font-medium">{String(m.name)}</p>
                  <p className="text-xs text-black/50">
                    {(m.university as { name: string })?.name} · {String(m.subjectBlock)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => remove("major", String(m.id))}
                >
                  O‘chirish
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "scores" && (
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <form onSubmit={addScore} className="space-y-4 rounded-3xl border border-black/5 p-6 dark:border-white/10">
            <h2 className="font-semibold">Ball qo‘shish</h2>
            <div>
              <Label>Yo‘nalish</Label>
              <Select name="majorId" required>
                <option value="">Tanlang</option>
                {majors.map((m) => (
                  <option key={String(m.id)} value={String(m.id)}>
                    {(m.university as { name: string })?.name} — {String(m.name)}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Yil</Label>
              <Input name="year" type="number" defaultValue={2025} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Grant ball</Label>
                <Input name="grantScore" type="number" step="0.1" />
              </div>
              <div>
                <Label>Kontrakt ball</Label>
                <Input name="contractScore" type="number" step="0.1" />
              </div>
            </div>
            <Button type="submit" className="w-full">
              Saqlash
            </Button>
          </form>
          <div className="space-y-3">
            {scores.map((s) => (
              <div
                key={String(s.id)}
                className="flex items-center justify-between rounded-2xl border border-black/5 px-4 py-3 dark:border-white/10"
              >
                <div>
                  <p className="font-medium">
                    {(s.major as { university: { name: string }; name: string })?.university
                      ?.name}{" "}
                    — {(s.major as { name: string })?.name}
                  </p>
                  <p className="text-xs text-black/50">
                    {String(s.year)}: grant {String(s.grantScore ?? "—")} / kontrakt{" "}
                    {String(s.contractScore ?? "—")}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => remove("score", String(s.id))}
                >
                  O‘chirish
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "import" && (
        <div className="grid gap-8 sm:grid-cols-2">
          <form
            onSubmit={onImport}
            className="space-y-4 rounded-3xl border border-black/5 p-6 dark:border-white/10"
          >
            <h2 className="font-semibold">Excel import</h2>
            <p className="text-sm text-black/50">
              Ustunlar: Universitet, Viloyat, Tur, Yonalish, Fan_bloki, Tolov,
              Talim, Kontrakt, Yil, Grant_ball, Kontrakt_ball
            </p>
            <Input name="file" type="file" accept=".xlsx,.xls,.csv" required />
            <Button type="submit" className="w-full">
              Import qilish
            </Button>
          </form>
          <div className="rounded-3xl border border-black/5 p-6 dark:border-white/10">
            <h2 className="font-semibold">Excel eksport</h2>
            <p className="mt-2 text-sm text-black/50">
              Barcha universitet, yo‘nalish va ballarni yuklab oling
            </p>
            <a href="/api/admin/excel" className="mt-6 inline-block">
              <Button variant="secondary">Eksport qilish</Button>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, startTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  SUBJECT_BLOCKS,
  PROVINCES,
  EDUCATION_TYPES,
  PAYMENT_TYPES,
  YEAR_OPTIONS,
  MAX_SCORE,
} from "@/lib/constants";

export function AnalyzeForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    subjectBlock: SUBJECT_BLOCKS[0] as string,
    score: "",
    province: "Barchasi",
    educationType: "KUNDUZGI",
    paymentType: "FARQI_YOQ",
    years: "5",
  });

  function update(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const score = Number(form.score);
    if (Number.isNaN(score) || score < 0 || score > MAX_SCORE) {
      toast.error("Ball 0 dan 189 gacha bo‘lishi kerak");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectBlock: form.subjectBlock,
          score,
          province: form.province,
          educationType: form.educationType,
          paymentType: form.paymentType,
          years: Number(form.years),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Tahlil amalga oshmadi");
        return;
      }

      sessionStorage.setItem(
        "abituriyent_results",
        JSON.stringify({
          input: {
            ...form,
            score,
            years: Number(form.years),
          },
          results: data.results,
        })
      );

      startTransition(() => {
        router.push("/natija");
      });
    } catch {
      toast.error("Tarmoq xatosi. Qayta urinib ko‘ring.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-2xl space-y-6">
      <div>
        <Label htmlFor="subjectBlock">Fanlar kombinatsiyasi</Label>
        <Select
          id="subjectBlock"
          value={form.subjectBlock}
          onChange={(e) => update("subjectBlock", e.target.value)}
          required
        >
          {SUBJECT_BLOCKS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor="score">To‘plagan ball (0–189)</Label>
        <Input
          id="score"
          type="number"
          inputMode="decimal"
          step="0.1"
          min={0}
          max={MAX_SCORE}
          placeholder="Masalan: 128.6"
          value={form.score}
          onChange={(e) => update("score", e.target.value)}
          required
        />
      </div>

      <div>
        <Label htmlFor="province">Viloyat</Label>
        <Select
          id="province"
          value={form.province}
          onChange={(e) => update("province", e.target.value)}
        >
          {PROVINCES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <Label htmlFor="educationType">Ta’lim turi</Label>
          <Select
            id="educationType"
            value={form.educationType}
            onChange={(e) => update("educationType", e.target.value)}
          >
            {EDUCATION_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="paymentType">To‘lov turi</Label>
          <Select
            id="paymentType"
            value={form.paymentType}
            onChange={(e) => update("paymentType", e.target.value)}
          >
            {PAYMENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="years">Oxirgi necha yil statistikasi</Label>
        <Select
          id="years"
          value={form.years}
          onChange={(e) => update("years", e.target.value)}
        >
          {YEAR_OPTIONS.map((y) => (
            <option key={y.value} value={y.value}>
              {y.label}
            </option>
          ))}
        </Select>
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={loading}>
        {loading ? "Tahlil qilinmoqda..." : "Tahlil qilish"}
      </Button>
    </form>
  );
}

import { z } from "zod";
import { MAX_SCORE, MIN_SCORE } from "@/lib/constants";

export const analyzeSchema = z.object({
  subjectBlock: z.string().min(1, "Fanlar kombinatsiyasini tanlang"),
  score: z
    .number()
    .min(MIN_SCORE, "Ball 0 dan kichik bo‘lmasligi kerak")
    .max(MAX_SCORE, "Ball 189 dan katta bo‘lmasligi kerak"),
  province: z.string().default("Barchasi"),
  educationType: z.enum(["KUNDUZGI", "SIRTQI", "KECHKI", "MASOFAVIY"]).optional(),
  paymentType: z.enum(["GRANT", "KONTRAKT", "FARQI_YOQ"]).default("FARQI_YOQ"),
  years: z.union([z.literal(3), z.literal(5), z.literal(10)]).default(5),
});

export type AnalyzeFormData = z.infer<typeof analyzeSchema>;

export const universitySchema = z.object({
  name: z.string().min(2),
  province: z.string().min(2),
  type: z.enum(["DAVLAT", "XUSUSIY"]),
  imageUrl: z.string().optional().or(z.literal("")),
  website: z.string().optional().or(z.literal("")),
  mapUrl: z.string().optional().or(z.literal("")),
  about: z.string().optional(),
});

export const majorSchema = z.object({
  universityId: z.string().min(1),
  name: z.string().min(2),
  subjectBlock: z.string().min(1),
  paymentType: z.enum(["GRANT", "KONTRAKT", "FARQI_YOQ"]),
  educationType: z.enum(["KUNDUZGI", "SIRTQI", "KECHKI", "MASOFAVIY"]),
  description: z.string().optional(),
  contractPrice: z.number().int().positive().optional(),
  durationYears: z.number().positive().default(4),
});

export const scoreSchema = z.object({
  majorId: z.string().min(1),
  year: z.number().int().min(2000).max(2100),
  grantScore: z.number().min(0).max(189).optional(),
  contractScore: z.number().min(0).max(189).optional(),
});

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(4),
});

# Abituriyent AI

O‘zbekiston abituriyentlari uchun professional web platforma.

Ballaringizni kiriting — tizim oxirgi yillar o‘tish ballari asosida mos universitet va yo‘nalishlarni tavsiya qiladi.

## Texnologiyalar

- Next.js 16 + TypeScript
- Tailwind CSS + Framer Motion
- Prisma ORM + PostgreSQL
- Recharts
- Vercel-ready

## Ishga tushirish

```bash
cp .env.example .env
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

## Admin

- URL: `/admin`
- Default: `admin@abituriyent.ai` / `admin123` (`.env` orqali o‘zgartiring)

## Asosiy sahifalar

| Yo‘l | Vazifa |
|------|--------|
| `/` | Landing |
| `/tahlil` | Ball kiritish |
| `/natija` | AI tahlil natijalari |
| `/universitetlar` | Universitetlar katalogi |
| `/yonalishlar` | Yo‘nalishlar |
| `/statistika` | Statistika |
| `/admin` | Admin panel |

## Muhim eslatma

Natijalar statistik ehtimol bo‘lib, qabul natijasini kafolatlamaydi.

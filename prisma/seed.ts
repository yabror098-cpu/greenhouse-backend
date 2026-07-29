import { PrismaClient, UniversityType, PaymentType, EducationType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const YEARS = [2021, 2022, 2023, 2024, 2025];

function jitter(base: number, yearIndex: number, trend: number) {
  const value = base + yearIndex * trend + (Math.sin(yearIndex * 1.7) * 1.8);
  return Math.round(Math.max(45, Math.min(185, value)) * 10) / 10;
}

async function main() {
  await prisma.passingScore.deleteMany();
  await prisma.major.deleteMany();
  await prisma.university.deleteMany();
  await prisma.searchLog.deleteMany();
  await prisma.platformStat.deleteMany();
  await prisma.admin.deleteMany();

  const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || "admin123", 10);
  await prisma.admin.create({
    data: {
      email: process.env.ADMIN_EMAIL || "admin@abituriyent.ai",
      passwordHash,
      name: "Super Admin",
    },
  });

  await prisma.platformStat.create({
    data: { id: "main", searches: 12840 },
  });

  const universities = [
    {
      name: "O‘zbekiston Milliy Universiteti",
      province: "Toshkent shahri",
      type: UniversityType.DAVLAT,
      website: "https://nuu.uz",
      mapUrl: "https://maps.google.com/?q=National+University+of+Uzbekistan",
      about:
        "O‘zbekistonning eng yirik va nufuzli oliy ta’lim muassasalaridan biri. Keng yo‘nalishlar va ilmiy maktablar bilan mashhur.",
      imageUrl: "https://images.unsplash.com/photo-1562774053-701939374585?w=1200&q=80",
      majors: [
        { name: "Amaliy matematika", subjectBlock: "Matematika + Fizika", paymentType: PaymentType.GRANT, educationType: EducationType.KUNDUZGI, contractPrice: 12000000, base: 148, trend: 1.2 },
        { name: "Fizika", subjectBlock: "Matematika + Fizika", paymentType: PaymentType.KONTRAKT, educationType: EducationType.KUNDUZGI, contractPrice: 11000000, base: 112, trend: 0.8 },
        { name: "Biologiya", subjectBlock: "Biologiya + Kimyo", paymentType: PaymentType.GRANT, educationType: EducationType.KUNDUZGI, contractPrice: 10500000, base: 132, trend: 0.6 },
        { name: "Tarix", subjectBlock: "Tarix + Geografiya", paymentType: PaymentType.FARQI_YOQ, educationType: EducationType.KUNDUZGI, contractPrice: 9800000, base: 98, trend: 0.4 },
      ],
    },
    {
      name: "Toshkent Axborot Texnologiyalari Universiteti",
      province: "Toshkent shahri",
      type: UniversityType.DAVLAT,
      website: "https://tuit.uz",
      mapUrl: "https://maps.google.com/?q=TUIT+Tashkent",
      about: "IT, dasturiy injiniring va raqamli texnologiyalar bo‘yicha yetakchi universitet.",
      imageUrl: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=1200&q=80",
      majors: [
        { name: "Dasturiy injiniring", subjectBlock: "Matematika + Fizika", paymentType: PaymentType.GRANT, educationType: EducationType.KUNDUZGI, contractPrice: 15000000, base: 162, trend: 1.5 },
        { name: "Axborot xavfsizligi", subjectBlock: "Matematika + Fizika", paymentType: PaymentType.KONTRAKT, educationType: EducationType.KUNDUZGI, contractPrice: 14500000, base: 141, trend: 1.1 },
        { name: "Kompyuter injiniringi", subjectBlock: "Matematika + Chet tili", paymentType: PaymentType.FARQI_YOQ, educationType: EducationType.KUNDUZGI, contractPrice: 14000000, base: 138, trend: 0.9 },
        { name: "Sun’iy intellekt", subjectBlock: "Matematika + Fizika", paymentType: PaymentType.GRANT, educationType: EducationType.KUNDUZGI, contractPrice: 16000000, base: 168, trend: 1.8 },
      ],
    },
    {
      name: "Toshkent Davlat Texnika Universiteti",
      province: "Toshkent shahri",
      type: UniversityType.DAVLAT,
      website: "https://tdtu.uz",
      mapUrl: "https://maps.google.com/?q=Tashkent+State+Technical+University",
      about: "Muhandislik, energetika va sanoat texnologiyalari bo‘yicha yetakchi texnik universitet.",
      imageUrl: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200&q=80",
      majors: [
        { name: "Energetika", subjectBlock: "Matematika + Fizika", paymentType: PaymentType.KONTRAKT, educationType: EducationType.KUNDUZGI, contractPrice: 11500000, base: 118, trend: 0.5 },
        { name: "Mexatronika", subjectBlock: "Matematika + Fizika", paymentType: PaymentType.GRANT, educationType: EducationType.KUNDUZGI, contractPrice: 12500000, base: 136, trend: 0.7 },
        { name: "Avtomobil transporti", subjectBlock: "Matematika + Fizika", paymentType: PaymentType.FARQI_YOQ, educationType: EducationType.SIRTQI, contractPrice: 9000000, base: 95, trend: 0.3 },
      ],
    },
    {
      name: "Toshkent Moliya Instituti",
      province: "Toshkent shahri",
      type: UniversityType.DAVLAT,
      website: "https://tfi.uz",
      mapUrl: "https://maps.google.com/?q=Tashkent+Financial+Institute",
      about: "Moliya, bank ishi va iqtisodiyot sohasida mutaxassislar tayyorlaydi.",
      imageUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&q=80",
      majors: [
        { name: "Bank ishi", subjectBlock: "Matematika + Chet tili", paymentType: PaymentType.GRANT, educationType: EducationType.KUNDUZGI, contractPrice: 13000000, base: 145, trend: 1.0 },
        { name: "Moliya va moliyaviy texnologiyalar", subjectBlock: "Matematika + Chet tili", paymentType: PaymentType.KONTRAKT, educationType: EducationType.KUNDUZGI, contractPrice: 13500000, base: 128, trend: 0.8 },
        { name: "Buxgalteriya hisobi", subjectBlock: "Matematika + Chet tili", paymentType: PaymentType.FARQI_YOQ, educationType: EducationType.KECHKI, contractPrice: 10000000, base: 108, trend: 0.4 },
      ],
    },
    {
      name: "Toshkent Tibbiyot Akademiyasi",
      province: "Toshkent shahri",
      type: UniversityType.DAVLAT,
      website: "https://tma.uz",
      mapUrl: "https://maps.google.com/?q=Tashkent+Medical+Academy",
      about: "Tibbiyot sohasida yuqori malakali kadrlar tayyorlovchi yetakchi oliygoh.",
      imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&q=80",
      majors: [
        { name: "Davolash ishi", subjectBlock: "Biologiya + Kimyo", paymentType: PaymentType.GRANT, educationType: EducationType.KUNDUZGI, contractPrice: 18000000, base: 172, trend: 1.3 },
        { name: "Stomatologiya", subjectBlock: "Biologiya + Kimyo", paymentType: PaymentType.KONTRAKT, educationType: EducationType.KUNDUZGI, contractPrice: 22000000, base: 165, trend: 1.1 },
        { name: "Farmatsiya", subjectBlock: "Biologiya + Kimyo", paymentType: PaymentType.FARQI_YOQ, educationType: EducationType.KUNDUZGI, contractPrice: 14000000, base: 140, trend: 0.7 },
      ],
    },
    {
      name: "Samarqand Davlat Universiteti",
      province: "Samarqand",
      type: UniversityType.DAVLAT,
      website: "https://samdu.uz",
      mapUrl: "https://maps.google.com/?q=Samarkand+State+University",
      about: "Tarixiy Samarqanddagi nufuzli universitet. Gumanitar va tabiiy fanlar bo‘yicha keng imkoniyatlar.",
      imageUrl: "https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?w=1200&q=80",
      majors: [
        { name: "Filologiya", subjectBlock: "Ona tili + Chet tili", paymentType: PaymentType.GRANT, educationType: EducationType.KUNDUZGI, contractPrice: 8500000, base: 102, trend: 0.5 },
        { name: "Geografiya", subjectBlock: "Tarix + Geografiya", paymentType: PaymentType.KONTRAKT, educationType: EducationType.KUNDUZGI, contractPrice: 8000000, base: 88, trend: 0.3 },
        { name: "Huquqshunoslik", subjectBlock: "Tarix + Huquq", paymentType: PaymentType.FARQI_YOQ, educationType: EducationType.KUNDUZGI, contractPrice: 11000000, base: 125, trend: 0.9 },
        { name: "Kimyo", subjectBlock: "Biologiya + Kimyo", paymentType: PaymentType.KONTRAKT, educationType: EducationType.KUNDUZGI, contractPrice: 9000000, base: 110, trend: 0.4 },
      ],
    },
    {
      name: "Andijon Davlat Universiteti",
      province: "Andijon",
      type: UniversityType.DAVLAT,
      website: "https://adu.uz",
      mapUrl: "https://maps.google.com/?q=Andijan+State+University",
      about: "Farg‘ona vodiysidagi yetakchi davlat universiteti.",
      imageUrl: "https://images.unsplash.com/photo-1606761568499-6d2451b23c66?w=1200&q=80",
      majors: [
        { name: "Informatika", subjectBlock: "Matematika + Fizika", paymentType: PaymentType.GRANT, educationType: EducationType.KUNDUZGI, contractPrice: 9500000, base: 120, trend: 0.8 },
        { name: "Pedagogika", subjectBlock: "Ona tili + Chet tili", paymentType: PaymentType.KONTRAKT, educationType: EducationType.SIRTQI, contractPrice: 7000000, base: 78, trend: 0.2 },
        { name: "Iqtisodiyot", subjectBlock: "Matematika + Chet tili", paymentType: PaymentType.FARQI_YOQ, educationType: EducationType.KUNDUZGI, contractPrice: 10000000, base: 115, trend: 0.6 },
      ],
    },
    {
      name: "Buxoro Davlat Universiteti",
      province: "Buxoro",
      type: UniversityType.DAVLAT,
      website: "https://buxdu.uz",
      mapUrl: "https://maps.google.com/?q=Bukhara+State+University",
      about: "Buxorodagi yirik oliy ta’lim muassasasi. Gumanitar va tabiiy yo‘nalishlar rivojlangan.",
      imageUrl: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=1200&q=80",
      majors: [
        { name: "Tarix", subjectBlock: "Tarix + Geografiya", paymentType: PaymentType.GRANT, educationType: EducationType.KUNDUZGI, contractPrice: 7500000, base: 92, trend: 0.3 },
        { name: "Ingliz tili", subjectBlock: "Ona tili + Chet tili", paymentType: PaymentType.KONTRAKT, educationType: EducationType.KUNDUZGI, contractPrice: 8500000, base: 105, trend: 0.5 },
        { name: "Matematika", subjectBlock: "Matematika + Fizika", paymentType: PaymentType.FARQI_YOQ, educationType: EducationType.KUNDUZGI, contractPrice: 8000000, base: 108, trend: 0.4 },
      ],
    },
    {
      name: "Farg‘ona Politexnika Instituti",
      province: "Farg‘ona",
      type: UniversityType.DAVLAT,
      website: "https://ferpi.uz",
      mapUrl: "https://maps.google.com/?q=Fergana+Polytechnic+Institute",
      about: "Muhandislik va texnik yo‘nalishlarda amaliy ta’lim beruvchi institut.",
      imageUrl: "https://images.unsplash.com/photo-1564981797816-1043664bf78d?w=1200&q=80",
      majors: [
        { name: "Qurilish", subjectBlock: "Matematika + Fizika", paymentType: PaymentType.KONTRAKT, educationType: EducationType.KUNDUZGI, contractPrice: 8500000, base: 98, trend: 0.4 },
        { name: "Axborot tizimlari", subjectBlock: "Matematika + Fizika", paymentType: PaymentType.GRANT, educationType: EducationType.KUNDUZGI, contractPrice: 10000000, base: 122, trend: 0.7 },
        { name: "Elektronika", subjectBlock: "Matematika + Fizika", paymentType: PaymentType.FARQI_YOQ, educationType: EducationType.KECHKI, contractPrice: 7800000, base: 90, trend: 0.3 },
      ],
    },
    {
      name: "INHA Universiteti Toshkent",
      province: "Toshkent shahri",
      type: UniversityType.XUSUSIY,
      website: "https://inha.uz",
      mapUrl: "https://maps.google.com/?q=INHA+University+Tashkent",
      about: "Xalqaro standartlardagi IT va biznes ta’limi beruvchi xususiy universitet.",
      imageUrl: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=1200&q=80",
      majors: [
        { name: "Computer Science", subjectBlock: "Matematika + Fizika", paymentType: PaymentType.KONTRAKT, educationType: EducationType.KUNDUZGI, contractPrice: 28000000, base: 155, trend: 1.2 },
        { name: "Business Administration", subjectBlock: "Matematika + Chet tili", paymentType: PaymentType.KONTRAKT, educationType: EducationType.KUNDUZGI, contractPrice: 26000000, base: 142, trend: 0.9 },
        { name: "Logistics", subjectBlock: "Matematika + Chet tili", paymentType: PaymentType.KONTRAKT, educationType: EducationType.KUNDUZGI, contractPrice: 24000000, base: 130, trend: 0.6 },
      ],
    },
    {
      name: "Amity Universiteti Toshkent",
      province: "Toshkent shahri",
      type: UniversityType.XUSUSIY,
      website: "https://amity.uz",
      mapUrl: "https://maps.google.com/?q=Amity+University+Tashkent",
      about: "Xalqaro dasturlar va zamonaviy o‘quv muhiti bilan tanilgan xususiy universitet.",
      imageUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&q=80",
      majors: [
        { name: "IT", subjectBlock: "Matematika + Fizika", paymentType: PaymentType.KONTRAKT, educationType: EducationType.KUNDUZGI, contractPrice: 25000000, base: 135, trend: 0.8 },
        { name: "Management", subjectBlock: "Matematika + Chet tili", paymentType: PaymentType.KONTRAKT, educationType: EducationType.MASOFAVIY, contractPrice: 20000000, base: 118, trend: 0.5 },
      ],
    },
    {
      name: "Qoraqalpog‘iston Davlat Universiteti",
      province: "Qoraqalpog‘iston",
      type: UniversityType.DAVLAT,
      website: "https://karsu.uz",
      mapUrl: "https://maps.google.com/?q=Karakalpak+State+University",
      about: "Qoraqalpog‘iston Respublikasidagi asosiy davlat universiteti.",
      imageUrl: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1200&q=80",
      majors: [
        { name: "Ekologiya", subjectBlock: "Biologiya + Kimyo", paymentType: PaymentType.GRANT, educationType: EducationType.KUNDUZGI, contractPrice: 7000000, base: 85, trend: 0.2 },
        { name: "Huquq", subjectBlock: "Tarix + Huquq", paymentType: PaymentType.KONTRAKT, educationType: EducationType.KUNDUZGI, contractPrice: 9000000, base: 110, trend: 0.5 },
        { name: "Filologiya", subjectBlock: "Ona tili + Chet tili", paymentType: PaymentType.FARQI_YOQ, educationType: EducationType.SIRTQI, contractPrice: 6500000, base: 75, trend: 0.2 },
      ],
    },
  ];

  for (const uni of universities) {
    const { majors, ...uniData } = uni;
    const created = await prisma.university.create({ data: uniData });

    for (const major of majors) {
      const { base, trend, ...majorData } = major;
      const createdMajor = await prisma.major.create({
        data: {
          ...majorData,
          universityId: created.id,
          description: `${major.name} yo‘nalishi ${created.name} da o‘qitiladi. Zamonaviy o‘quv dasturi va amaliyot imkoniyatlari mavjud.`,
        },
      });

      for (let i = 0; i < YEARS.length; i++) {
        const grant = jitter(base, i, trend);
        const contract = Math.round((grant - 18 - i * 0.4) * 10) / 10;
        await prisma.passingScore.create({
          data: {
            majorId: createdMajor.id,
            year: YEARS[i],
            grantScore: grant,
            contractScore: Math.max(50, contract),
          },
        });
      }
    }
  }

  console.log("Seed muvaffaqiyatli yakunlandi.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

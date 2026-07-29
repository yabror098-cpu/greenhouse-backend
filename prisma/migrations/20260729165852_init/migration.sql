-- CreateEnum
CREATE TYPE "UniversityType" AS ENUM ('DAVLAT', 'XUSUSIY');

-- CreateEnum
CREATE TYPE "PaymentType" AS ENUM ('GRANT', 'KONTRAKT', 'FARQI_YOQ');

-- CreateEnum
CREATE TYPE "EducationType" AS ENUM ('KUNDUZGI', 'SIRTQI', 'KECHKI', 'MASOFAVIY');

-- CreateTable
CREATE TABLE "University" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "type" "UniversityType" NOT NULL,
    "imageUrl" TEXT,
    "website" TEXT,
    "mapUrl" TEXT,
    "about" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "University_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Major" (
    "id" TEXT NOT NULL,
    "universityId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "subjectBlock" TEXT NOT NULL,
    "paymentType" "PaymentType" NOT NULL,
    "educationType" "EducationType" NOT NULL,
    "description" TEXT,
    "contractPrice" INTEGER,
    "durationYears" DOUBLE PRECISION NOT NULL DEFAULT 4,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Major_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PassingScore" (
    "id" TEXT NOT NULL,
    "majorId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "grantScore" DOUBLE PRECISION,
    "contractScore" DOUBLE PRECISION,

    CONSTRAINT "PassingScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Admin" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Admin_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SearchLog" (
    "id" TEXT NOT NULL,
    "subjectBlock" TEXT,
    "score" DOUBLE PRECISION,
    "province" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SearchLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlatformStat" (
    "id" TEXT NOT NULL DEFAULT 'main',
    "searches" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "PlatformStat_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "University_province_idx" ON "University"("province");

-- CreateIndex
CREATE INDEX "University_type_idx" ON "University"("type");

-- CreateIndex
CREATE INDEX "University_name_idx" ON "University"("name");

-- CreateIndex
CREATE INDEX "Major_subjectBlock_idx" ON "Major"("subjectBlock");

-- CreateIndex
CREATE INDEX "Major_paymentType_idx" ON "Major"("paymentType");

-- CreateIndex
CREATE INDEX "Major_educationType_idx" ON "Major"("educationType");

-- CreateIndex
CREATE INDEX "Major_universityId_idx" ON "Major"("universityId");

-- CreateIndex
CREATE INDEX "Major_name_idx" ON "Major"("name");

-- CreateIndex
CREATE INDEX "PassingScore_year_idx" ON "PassingScore"("year");

-- CreateIndex
CREATE UNIQUE INDEX "PassingScore_majorId_year_key" ON "PassingScore"("majorId", "year");

-- CreateIndex
CREATE UNIQUE INDEX "Admin_email_key" ON "Admin"("email");

-- CreateIndex
CREATE INDEX "SearchLog_createdAt_idx" ON "SearchLog"("createdAt");

-- AddForeignKey
ALTER TABLE "Major" ADD CONSTRAINT "Major_universityId_fkey" FOREIGN KEY ("universityId") REFERENCES "University"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PassingScore" ADD CONSTRAINT "PassingScore_majorId_fkey" FOREIGN KEY ("majorId") REFERENCES "Major"("id") ON DELETE CASCADE ON UPDATE CASCADE;

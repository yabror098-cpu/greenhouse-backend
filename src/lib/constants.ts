export const APP_NAME = "Abituriyent AI";

export const SUBJECT_BLOCKS = [
  "Matematika + Fizika",
  "Matematika + Chet tili",
  "Biologiya + Kimyo",
  "Tarix + Geografiya",
  "Tarix + Huquq",
  "Ona tili + Chet tili",
  "Matematika + Geografiya",
  "Kimyo + Biologiya",
] as const;

export const PROVINCES = [
  "Barchasi",
  "Toshkent shahri",
  "Toshkent viloyati",
  "Andijon",
  "Buxoro",
  "Farg‘ona",
  "Jizzax",
  "Xorazm",
  "Namangan",
  "Navoiy",
  "Qashqadaryo",
  "Samarqand",
  "Sirdaryo",
  "Surxondaryo",
  "Qoraqalpog‘iston",
] as const;

export const EDUCATION_TYPES = [
  { value: "KUNDUZGI", label: "Kunduzgi" },
  { value: "SIRTQI", label: "Sirtqi" },
  { value: "KECHKI", label: "Kechki" },
  { value: "MASOFAVIY", label: "Masofaviy" },
] as const;

export const PAYMENT_TYPES = [
  { value: "GRANT", label: "Grant" },
  { value: "KONTRAKT", label: "Kontrakt" },
  { value: "FARQI_YOQ", label: "Farqi yo‘q" },
] as const;

export const YEAR_OPTIONS = [
  { value: 3, label: "3 yil" },
  { value: 5, label: "5 yil" },
  { value: 10, label: "10 yil" },
] as const;

export const NAV_LINKS = [
  { href: "/", label: "Bosh sahifa" },
  { href: "/universitetlar", label: "Universitetlar" },
  { href: "/yonalishlar", label: "Yo‘nalishlar" },
  { href: "/statistika", label: "Statistika" },
  { href: "/biz-haqimizda", label: "Biz haqimizda" },
] as const;

export const DISCLAIMER =
  "Ushbu natija oldingi yillar statistik ma’lumotlari asosida hisoblangan bo‘lib, qabul natijasini kafolatlamaydi.";

export const MAX_SCORE = 189;
export const MIN_SCORE = 0;

import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Admin kirish",
};

export default function AdminPage() {
  return <AdminLoginForm />;
}

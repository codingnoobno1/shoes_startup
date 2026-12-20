import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerAccount } from "@/components/customer-account";
export const metadata: Metadata = { title: "Create your account", robots: { index: false, follow: false } };
export default function CreateAccountPage() {
  return <Suspense fallback={<p className="pageLoading">Loading registration…</p>}><CustomerAccount initialMode="register" /></Suspense>;
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerAccount } from "@/components/customer-account";
export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };
export default function SignInPage() {
  return <Suspense fallback={<p className="pageLoading">Loading sign-in…</p>}><CustomerAccount initialMode="signin" /></Suspense>;
}

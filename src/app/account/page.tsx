import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerAccount } from "@/components/customer-account";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};
export default function AccountPage() {
  return (
    <Suspense fallback={<p className="pageLoading">Loading your account…</p>}>
      <CustomerAccount />
    </Suspense>
  );
}

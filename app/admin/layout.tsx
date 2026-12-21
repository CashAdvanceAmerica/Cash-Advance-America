import type { Metadata } from "next";
import { BackHome } from "@/components/ui/BackHome";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
      <BackHome label="Back to website" className="mb-6" />
      {children}
    </div>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentStaff } from "@/lib/admin-guard";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Gate the whole /admin area here (replaces the Node.js proxy/middleware, which
// isn't supported on Cloudflare Workers). Individual pages still enforce roles.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await currentStaff();
  if (!user) redirect("/masuk");
  return <div className="container-page py-6">{children}</div>;
}

import "server-only";
// Demo customer accounts for the sign-in screens (never real customers). Reads through lib/data.ts.
import { getDemoUsers } from "@/lib/data";
import type { DemoUserLite } from "@/lib/demo-accounts";

export async function getDemoCustomers(): Promise<DemoUserLite[]> {
  return (await getDemoUsers())
    .filter((u) => u.role === "customer")
    .map((u) => ({ id: u.id, name: u.name, email: u.email, phone: u.phone, demoPassword: u.demoPassword, addresses: u.addresses, trade: !!u.tradeAccount, tradeAccount: u.tradeAccount ? { businessName: u.tradeAccount.businessName, gstin: u.tradeAccount.gstin, tier: u.tradeAccount.tier } : undefined }));
}

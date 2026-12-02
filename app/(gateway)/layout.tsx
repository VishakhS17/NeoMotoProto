import { PrototypeNotice } from "@/components/layout/PrototypeNotice";

/** The simulated payment gateway is a separate "site": no store header or footer, only the prototype notice. */
export default function GatewayLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-[#eef1f5]">
      <main id="main" className="flex-1">{children}</main>
      <PrototypeNotice />
    </div>
  );
}

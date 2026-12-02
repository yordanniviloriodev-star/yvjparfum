import type { Metadata } from "next";
import { AccountView } from "@/components/account/AccountView";
import { container } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Mi cuenta",
  description: "Tu cuenta de YVJPARFUM: cupones, favoritos y carrito guardados.",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return (
    <div className={`${container} py-14`}>
      <AccountView />
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { coffeeShopService } from "@coffee-shop/api/client";
import { ShopProvider } from "@coffee-shop/ui/state";
import {
  Button,
  PageHeader,
  PageMain,
  PageShell,
  PageTitle,
  ToastProvider,
  useToast,
} from "@coffee-shop/ui";

const NAV_ITEMS = [
  { href: "/cashier", label: "Cashier" },
  { href: "/kitchen", label: "Kitchen" },
] as const;

const ResetShopButton = () => {
  const { notify } = useToast();

  const handleReset = async () => {
    const { ok, data } = await coffeeShopService.resetShop();
    if (ok) {
      notify("info", "Shop reset to initial inventory and menu.");
    } else {
      notify("danger", data.error);
    }
  };

  return (
    <Button variant="default" size="md" onClick={handleReset}>
      Reset Shop Store
    </Button>
  );
};

export const ShopShell = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();

  return (
    <ToastProvider>
      <ShopProvider>
        <PageShell>
          <PageMain>
            <PageHeader>
              <PageTitle>Coffee Shop</PageTitle>
              <ResetShopButton />
              <nav aria-label="Views" className="flex gap-2">
                {NAV_ITEMS.map((item) => {
                  const active =
                    pathname === item.href ||
                    (item.href === "/cashier" && pathname === "/");
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`rounded px-4 py-2 text-sm font-medium ${
                        active
                          ? "bg-accent text-accent-foreground"
                          : "bg-surface-muted text-foreground hover:opacity-85"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </PageHeader>

            {children}
          </PageMain>
        </PageShell>
      </ShopProvider>
    </ToastProvider>
  );
};

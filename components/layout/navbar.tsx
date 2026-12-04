"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings } from "lucide-react";

import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { MobileNav } from "@/components/layout/mobile-nav";
import { NAV_LINKS, SITE_NAME } from "@/utils/constants";

const emptySubscribe = () => () => {};
function useIsLocalDevHost(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () =>
      process.env.NODE_ENV === "development" &&
      (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"),
    () => false
  );
}

export function Navbar() {
  const pathname = usePathname();
  const isLocalDev = useIsLocalDevHost();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 transition-colors duration-200">
      <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex min-w-0 items-center gap-2.5" aria-label={`${SITE_NAME}, kembali ke beranda`}>
          <span className="flex size-8 shrink-0 items-center justify-center text-accent transition-colors duration-200 group-hover:text-foreground">
            <Logo className="size-7" />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-display text-base font-semibold tracking-tight text-foreground">{SITE_NAME}</span>
            <span className="hidden text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground sm:block">
              Basis pengetahuan siber
            </span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-4 lg:gap-5 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = link.href === "/" ? pathname === "/" : pathname === link.href || pathname.startsWith(`${link.href}/`);

            return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive ? "page" : undefined}
              className={
                isActive
                  ? "border-b-2 border-accent px-0.5 py-2.5 text-sm font-medium text-foreground transition-[color,border-color] duration-200"
                  : "border-b-2 border-transparent px-0.5 py-2.5 text-sm font-medium text-muted-foreground transition-[color,border-color] duration-200 hover:border-border-hover hover:text-foreground"
              }
            >
              {link.label}
            </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1">
          {isLocalDev && (
            <Link
              href="/settings"
              aria-label="Pengaturan lokal"
              title="Pengaturan lokal (hanya localhost)"
              className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Settings className="size-4" aria-hidden="true" />
            </Link>
          )}
          <ThemeToggle />
          <MobileNav links={NAV_LINKS} />
        </div>
      </div>
    </header>
  );
}

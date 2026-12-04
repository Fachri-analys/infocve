import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { LocalSettingsForm } from "@/components/settings/local-settings-form";
import { getLocalSettingsView, isLocalOnlyEnvironment } from "@/lib/config/local-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pengaturan Lokal",
  robots: { index: false, follow: false },
};

export default async function LocalSettingsPage() {
  const hdrs = await headers();
  if (!isLocalOnlyEnvironment(hdrs.get("host"), hdrs.get("x-forwarded-host"), hdrs.get("x-forwarded-for"))) {
    notFound();
  }

  const initialSettings = getLocalSettingsView();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 animate-fade-in">
      <Breadcrumb items={[{ label: "Pengaturan Lokal" }]} />

      <div className="mb-8 border-b border-border pb-6">
        <p className="eyebrow mb-2 text-[10px] text-accent">Khusus Localhost · Development</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Pengaturan Lokal InfoCVE
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Perubahan disimpan ke <code className="data-tag text-foreground">.env.local</code> dan langsung diterapkan ke proses server lokal. Halaman ini otomatis nonaktif di lingkungan hosting.
        </p>
      </div>

      <LocalSettingsForm initialSettings={initialSettings} />
    </div>
  );
}

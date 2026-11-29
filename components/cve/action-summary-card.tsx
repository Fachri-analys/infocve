import { ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AttackVector, CVE, PrivilegesRequired, UserInteraction } from "@/types/cve";

function describeVector(vector?: AttackVector): string {
  switch (vector) {
    case "NETWORK":
      return "Jaringan / Internet (jarak jauh)";
    case "ADJACENT_NETWORK":
      return "Jaringan lokal (segmen sama)";
    case "LOCAL":
      return "Akses lokal pada perangkat";
    case "PHYSICAL":
      return "Akses fisik ke perangkat";
    default:
      return "Belum dinilai";
  }
}

function describePrivileges(priv?: PrivilegesRequired): string {
  switch (priv) {
    case "NONE":
      return "Tanpa login / autentikasi";
    case "LOW":
      return "Butuh akun pengguna biasa";
    case "HIGH":
      return "Butuh hak akses admin/tinggi";
    default:
      return "Belum dinilai";
  }
}

function describeInteraction(ui?: UserInteraction): string {
  switch (ui) {
    case "NONE":
      return "Otomatis, tanpa interaksi pengguna";
    case "REQUIRED":
    case "ACTIVE":
    case "PASSIVE":
      return "Membutuhkan aksi pengguna";
    default:
      return "Belum dinilai";
  }
}

function buildActionAdvice(cve: CVE): string {
  if (cve.cisaKev?.requiredAction) {
    return cve.cisaKev.requiredAction;
  }
  const hasPatchRef = cve.references?.some((ref) =>
    ref.tags?.some((tag) => /patch|vendor advisory|mitigation/i.test(tag))
  );
  const target = [cve.vendor, cve.product].filter(Boolean).join(" ").trim() || "produk terkait";
  if (hasPatchRef) {
    return `Segera perbarui ${target} ke versi perbaikan atau terapkan mitigasi pada referensi resmi di bawah.`;
  }
  return `Periksa versi ${target} yang terpasang dan pantau pembaruan keamanan dari vendor terkait.`;
}

export function ActionSummaryCard({ cve }: { cve: CVE }) {
  const cvss = cve.cvss;
  const items = [
    { label: "Akses serangan", value: describeVector(cvss?.attackVector) },
    { label: "Izin yang dibutuhkan", value: describePrivileges(cvss?.privilegesRequired) },
    { label: "Interaksi pengguna", value: describeInteraction(cvss?.userInteraction) },
    {
      label: "Status eksploitasi",
      value: cve.cisaKev?.isKev
        ? "Dieksploitasi aktif (CISA KEV)"
        : cve.hasPoc
          ? "PoC / Exploit publik tersedia"
          : "Belum ada laporan eksploit aktif",
    },
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <p className="eyebrow text-[10px]">Panduan cepat</p>
        <CardTitle className="mt-1 flex items-center gap-2 text-base">
          <ShieldCheck className="size-4 text-accent" />
          Ringkasan Aksi &amp; Kondisi Serangan
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {items.map((item) => (
            <div key={item.label} className="border border-border bg-background/40 px-3 py-2.5">
              <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{item.label}</dt>
              <dd className="mt-1 text-sm font-medium text-foreground">{item.value}</dd>
            </div>
          ))}
        </dl>
        <div className="border-t border-border pt-3 text-sm leading-relaxed text-foreground">
          <span className="font-medium text-accent">Langkah disarankan: </span>
          {buildActionAdvice(cve)}
        </div>
      </CardContent>
    </Card>
  );
}

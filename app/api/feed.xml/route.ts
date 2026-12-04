import { NextResponse } from "next/server";
import { searchCVEs } from "@/lib/nvd";
import { isValidSeverity } from "@/utils/severity";
import { isValidCategory } from "@/utils/constants";

export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

  const query = searchParams.get("q")?.trim().slice(0, 200) || undefined;
  const vendor = searchParams.get("vendor")?.trim() || undefined;
  const product = searchParams.get("product")?.trim() || undefined;
  const cwe = searchParams.get("cwe")?.trim().toUpperCase() || undefined;
  const categoryRaw = searchParams.get("category")?.trim();
  const category = categoryRaw && isValidCategory(categoryRaw) ? categoryRaw : undefined;
  const severity = searchParams.getAll("severity").filter(isValidSeverity);
  const cisaKevOnly = searchParams.get("cisaKevOnly") === "true" || searchParams.get("cisaKevOnly") === "1";
  const hasPocOnly = searchParams.get("hasPocOnly") === "true" || searchParams.get("hasPocOnly") === "1";

  const { results } = await searchCVEs({
    query,
    vendor: vendor ? [vendor] : undefined,
    product: product ? [product] : undefined,
    cwe: cwe ? [cwe] : undefined,
    category,
    severity: severity.length ? severity : undefined,
    cisaKevOnly: cisaKevOnly || undefined,
    hasPocOnly: hasPocOnly || undefined,
    sortBy: "publishedDate",
    sortOrder: "desc",
    page: 1,
    pageSize: 30,
  });

  const filterSummary = [
    vendor && `Vendor: ${vendor}`,
    product && `Produk: ${product}`,
    severity.length && `Keparahan: ${severity.join(", ")}`,
    cisaKevOnly && "CISA KEV",
    hasPocOnly && "Ada PoC",
    query && `Kata kunci: ${query}`,
  ]
    .filter(Boolean)
    .join(" · ");

  const channelTitle = filterSummary ? `InfoCVE Feed (${filterSummary})` : "InfoCVE — CVE Terbaru";
  const itemsXml = results
    .map((cve) => {
      const link = `${siteUrl}/cve/${encodeURIComponent(cve.id)}`;
      const severityText = cve.cvss ? `${cve.cvss.severity} (${cve.cvss.baseScore.toFixed(1)})` : "UNRATED";
      const desc = cve.descriptionId || cve.descriptionEn || cve.title;
      const pubDate = new Date(cve.publishedDate);
      const rfcDate = Number.isNaN(pubDate.getTime()) ? new Date().toUTCString() : pubDate.toUTCString();
      return `    <item>
      <title>${escapeXml(`${cve.id} [${severityText}] — ${cve.title}`)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${escapeXml(rfcDate)}</pubDate>
      <description>${escapeXml(desc)}</description>
    </item>`;
    })
    .join("\n");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(channelTitle)}</title>
    <link>${escapeXml(`${siteUrl}/search`)}</link>
    <description>${escapeXml("Feed pembaruan kerentanan CVE berbahasa Indonesia dari InfoCVE.")}</description>
    <language>id</language>
${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(rss, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}

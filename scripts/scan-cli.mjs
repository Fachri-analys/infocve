#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import path from "node:path";

function parseArgs(argv) {
  const args = {
    dir: process.cwd(),
    url: process.env.INFOCVE_URL || "http://localhost:3000",
    failOn: "high",
    json: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dir" && argv[i + 1]) args.dir = path.resolve(argv[++i]);
    else if (arg === "--url" && argv[i + 1]) args.url = argv[++i];
    else if (arg === "--fail-on" && argv[i + 1]) args.failOn = argv[++i].toLowerCase();
    else if (arg === "--json") args.json = true;
    else if (arg === "--help" || arg === "-h") {
      console.log("Usage: node scripts/scan-cli.mjs [--dir <path>] [--url <baseUrl>] [--fail-on critical|high|any|none] [--json]");
      process.exit(0);
    }
  }
  return args;
}

function shouldFail(findings, failOn) {
  if (failOn === "none") return false;
  const detected = findings.filter((f) => f.currentDetected);
  if (detected.length === 0) return false;
  if (failOn === "any") return true;
  if (failOn === "critical") return detected.some((f) => f.priority === "CRITICAL" || f.severity === "CRITICAL");
  return detected.some((f) => ["CRITICAL", "HIGH"].includes(f.priority) || ["CRITICAL", "HIGH"].includes(f.severity));
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const pkgPath = path.join(args.dir, "package.json");
  const lockPath = path.join(args.dir, "package-lock.json");

  const [pkgBytes, lockBytes] = await Promise.all([readFile(pkgPath), readFile(lockPath)]);
  const form = new FormData();
  form.set("packageJson", new Blob([pkgBytes], { type: "application/json" }), "package.json");
  form.set("packageLockJson", new Blob([lockBytes], { type: "application/json" }), "package-lock.json");

  const target = `${args.url.replace(/\/+$/, "")}/api/dependency-scans`;
  const res = await fetch(target, { method: "POST", body: form });
  const payload = await res.json();
  if (!res.ok || !payload.report) {
    console.error("Scan failed:", payload.error || res.statusText);
    process.exit(2);
  }

  const { report } = payload;
  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    const detected = report.findings.filter((f) => f.currentDetected);
    console.log(`InfoCVE Scan (${report.status}) · ${report.scope.packageCount} packages · ${detected.length} CVE terdeteksi`);
    for (const f of detected) {
      const fix = f.fixedVersions?.length ? `fix: ${f.fixedVersions.join(", ")}` : "belum ada versi fix";
      console.log(`- [${f.priority}] ${f.cveId} · ${f.packageName}@${f.version} (${fix})`);
    }
  }

  if (shouldFail(report.findings, args.failOn)) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(2);
});

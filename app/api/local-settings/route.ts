import { NextResponse } from "next/server";
import {
  getLocalSettingsView,
  isLocalOnlyEnvironment,
  isSameOriginLocalRequest,
  persistEnvLocalUpdates,
  validateLocalSettingsInput,
  type LocalSettingsUpdateInput,
} from "@/lib/config/local-settings";
import { restartSyncScheduler } from "@/lib/sync/sync-scheduler";
import { SyncEngine } from "@/lib/sync/sync-engine";

export const dynamic = "force-dynamic";

function notFoundResponse() {
  return NextResponse.json({ error: "Not found" }, { status: 404, headers: { "Cache-Control": "no-store" } });
}

function isAllowedLocalRequest(request: Request): boolean {
  return isLocalOnlyEnvironment(
    request.headers.get("host"),
    request.headers.get("x-forwarded-host"),
    request.headers.get("x-forwarded-for")
  );
}

export async function GET(request: Request) {
  if (!isAllowedLocalRequest(request)) {
    return notFoundResponse();
  }
  return NextResponse.json({ settings: getLocalSettingsView() }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request) {
  if (!isAllowedLocalRequest(request)) {
    return notFoundResponse();
  }
  if (!isSameOriginLocalRequest(request)) {
    return NextResponse.json({ error: "Permintaan lintas situs ditolak." }, { status: 403, headers: { "Cache-Control": "no-store" } });
  }

  let body: LocalSettingsUpdateInput;
  try {
    body = (await request.json()) as LocalSettingsUpdateInput;
  } catch {
    return NextResponse.json({ error: "Format JSON tidak valid." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Payload pengaturan tidak valid." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  const validation = validateLocalSettingsInput(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  await persistEnvLocalUpdates(validation.envUpdates);
  restartSyncScheduler();

  return NextResponse.json(
    {
      settings: getLocalSettingsView(),
      message: "Pengaturan lokal tersimpan ke .env.local dan langsung diterapkan.",
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  if (!isAllowedLocalRequest(request)) {
    return notFoundResponse();
  }
  if (!isSameOriginLocalRequest(request)) {
    return NextResponse.json({ error: "Permintaan lintas situs ditolak." }, { status: 403, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as { action?: string };
    if (body.action !== "syncNow") {
      return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }
    const view = getLocalSettingsView();
    const result = await SyncEngine.runFullSync({
      hours: view.syncIntervalHours,
      maxItems: view.syncMaxItemsPerRun,
      forceRecent: true,
    });
    return NextResponse.json(
      { ok: true, result, message: "Sinkronisasi CVE selesai dijalankan." },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[LocalSettings] Manual sync failed:", error);
    return NextResponse.json(
      { error: "Sinkronisasi gagal dijalankan." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

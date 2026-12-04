import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { getDb } from "@/lib/db";
import { CveRepository } from "@/lib/db/cve-repository";
import { getNeonStats, getNeonSyncState } from "@/lib/db/neon-cve-repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (process.env.VERCEL) {
      const connectionString = process.env.DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim();
      if (!connectionString) {
        return NextResponse.json(
          { status: "unhealthy", error: "Neon DATABASE_URL is not configured.", timestamp: new Date().toISOString() },
          { status: 503 }
        );
      }

      await neon(connectionString).query("SELECT 1");
      const [stats, syncState] = await Promise.all([getNeonStats(), getNeonSyncState()]);
      return NextResponse.json({
        status: "healthy",
        timestamp: new Date().toISOString(),
        version: "0.1.0",
        database: "Neon Postgres",
        cveData: "NVD incremental sync with persistent Neon catalog",
        stats,
        sync: {
          lastModifiedAt: syncState.last_modified_at,
          backfillCompletedAt: syncState.backfill_completed_at,
          inProgress: Boolean(syncState.lease_owner),
        },
      });
    }

    const db = getDb();
    const stats = CveRepository.getStats();
    const sources = db.prepare("SELECT id, name, type, sync_status, last_sync_at, total_records FROM data_sources").all();

    return NextResponse.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      version: "0.1.0",
      database: "sqlite (native)",
      stats,
      dataSources: sources,
    });
  } catch (err: unknown) {
    console.error("[Health] Service health check failed:", err);
    return NextResponse.json(
      { status: "unhealthy", error: "Service health check failed.", timestamp: new Date().toISOString() },
      { status: 500 }
    );
  }
}

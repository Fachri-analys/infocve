import "server-only";
import { SyncEngine } from "./sync-engine";

let schedulerInitialized = false;
let schedulerTimer: ReturnType<typeof setInterval> | null = null;

function startPeriodicSync(): void {
  if (schedulerTimer) {
    clearInterval(schedulerTimer);
    schedulerTimer = null;
  }

  if (process.env.SYNC_AUTO_ENABLED === "false" || process.env.SYNC_AUTO_ENABLED === "0") {
    console.log("[SyncScheduler] Background auto-sync dinonaktifkan (SYNC_AUTO_ENABLED=false).");
    return;
  }

  const hours = Math.max(1, parseInt(process.env.SYNC_INTERVAL_HOURS || "6", 10) || 6);
  const maxItems = Math.max(10, parseInt(process.env.SYNC_MAX_ITEMS_PER_RUN || "100", 10) || 100);
  const intervalMs = hours * 60 * 60 * 1000;

  console.log(`[SyncScheduler] Penjadwal sinkronisasi otomatis aktif: setiap ${hours} jam (jendela: ${hours} jam, maks: ${maxItems} entri).`);

  // Periodic background interval
  schedulerTimer = setInterval(() => {
    console.log(`[SyncScheduler] Menjalankan sinkronisasi CVE berkala (${hours} jam terakhir)...`);
    SyncEngine.runFullSync({ hours, maxItems, forceRecent: true }).catch((err) => {
      console.error("[SyncScheduler] Periodic sync failed:", err);
    });
  }, intervalMs);

  schedulerTimer.unref?.();
}

/**
 * In-process background scheduler for automatic CVE synchronization.
 * Runs in long-lived Node.js runtimes (development, VPS, Docker, self-hosted).
 * Configurable via SYNC_INTERVAL_HOURS and SYNC_MAX_ITEMS_PER_RUN.
 */
export function initSyncScheduler(): void {
  if (schedulerInitialized) return;
  schedulerInitialized = true;

  startPeriodicSync();

  if (process.env.SYNC_AUTO_ENABLED !== "false" && process.env.SYNC_AUTO_ENABLED !== "0") {
    SyncEngine.autoSyncIfEmpty().catch((err) => {
      console.error("[SyncScheduler] Initial auto-sync error:", err);
    });
  }
}

/** Reloads the in-process scheduler after local settings are updated. */
export function restartSyncScheduler(): void {
  schedulerInitialized = true;
  startPeriodicSync();
}

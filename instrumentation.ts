export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && !process.env.VERCEL) {
    const { initSyncScheduler } = await import("@/lib/sync/sync-scheduler");
    initSyncScheduler();
  }
}

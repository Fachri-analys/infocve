import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  getLocalSettingsView,
  isLocalOnlyEnvironment,
  isSameOriginLocalRequest,
  persistEnvLocalUpdates,
  validateLocalSettingsInput,
} from "@/lib/config/local-settings";

describe("local settings guard, validation, and .env.local persistence", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("allows only localhost hosts in development outside Vercel", () => {
    vi.stubEnv("NODE_ENV", "development");
    delete process.env.VERCEL;
    delete process.env.VERCEL_ENV;

    expect(isLocalOnlyEnvironment("localhost:3000")).toBe(true);
    expect(isLocalOnlyEnvironment("127.0.0.1:3000")).toBe(true);
    expect(isLocalOnlyEnvironment("[::1]:3000")).toBe(true);
    expect(isLocalOnlyEnvironment("infocve.id")).toBe(false);
    expect(isLocalOnlyEnvironment("localhost:3000", "evil.example")).toBe(false);
    expect(isLocalOnlyEnvironment("localhost:3000", null, "203.0.113.5")).toBe(false);
    expect(isLocalOnlyEnvironment("")).toBe(false);

    const validReq = new Request("http://localhost:3000/api/local-settings", {
      method: "PUT",
      headers: { "content-type": "application/json", origin: "http://localhost:3000", "sec-fetch-site": "same-origin" },
    });
    expect(isSameOriginLocalRequest(validReq)).toBe(true);

    const crossSiteReq = new Request("http://localhost:3000/api/local-settings", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://evil.example", "sec-fetch-site": "cross-site" },
    });
    expect(isSameOriginLocalRequest(crossSiteReq)).toBe(false);

    const textPlainReq = new Request("http://localhost:3000/api/local-settings", {
      method: "POST",
      headers: { "content-type": "text/plain" },
    });
    expect(isSameOriginLocalRequest(textPlainReq)).toBe(false);

    vi.stubEnv("NODE_ENV", "production");
    expect(isLocalOnlyEnvironment("localhost:3000")).toBe(false);

    vi.stubEnv("NODE_ENV", "development");
    process.env.VERCEL = "1";
    expect(isLocalOnlyEnvironment("localhost:3000")).toBe(false);
  });

  it("validates ranges and webhook URLs", () => {
    expect(validateLocalSettingsInput({ syncIntervalHours: 0 }).ok).toBe(false);
    expect(validateLocalSettingsInput({ syncMaxItemsPerRun: 5 }).ok).toBe(false);
    expect(validateLocalSettingsInput({ dependencyScanRetentionDays: 999 }).ok).toBe(false);
    expect(validateLocalSettingsInput({ notificationWebhookUrl: "http://example.com/hook" }).ok).toBe(false);
    expect(validateLocalSettingsInput({ notificationWebhookUrl: "https://127.0.0.1/hook" }).ok).toBe(false);

    const valid = validateLocalSettingsInput({
      syncAutoEnabled: true,
      syncIntervalHours: 12,
      syncMaxItemsPerRun: 250,
      notificationsEnabled: true,
      notificationWebhookUrl: "https://discord.com/api/webhooks/123/abc",
      notificationWatchVendors: "nginx, , postgresql",
      notificationKevOnly: true,
      translationUrl: "https://translate.example.com/translate",
      dependencyScanRetentionDays: 30,
    });
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.envUpdates.SYNC_INTERVAL_HOURS).toBe("12");
      expect(valid.envUpdates.SYNC_MAX_ITEMS_PER_RUN).toBe("250");
      expect(valid.envUpdates.NOTIFICATION_WATCH_VENDORS).toBe("nginx, postgresql");
      expect(valid.envUpdates.NOTIFICATION_KEV_ONLY).toBe("true");
    }
  });

  it("persists updates to .env.local while preserving unrelated keys and secrets", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "infocve-env-"));
    const envPath = path.join(dir, ".env.local");
    try {
      await writeFile(
        envPath,
        [
          "ADMIN_SECRET=keep-me",
          "SYNC_INTERVAL_HOURS=6",
          "# GITHUB_TOKEN=old",
          "DATABASE_URL=postgres://example",
        ].join("\n"),
        "utf8"
      );

      await persistEnvLocalUpdates(
        {
          SYNC_INTERVAL_HOURS: "12",
          GITHUB_TOKEN: "ghp_testtoken123",
          NVD_API_KEY: "nvd-key\ninjected",
        },
        envPath
      );

      const saved = await readFile(envPath, "utf8");
      expect(saved).toContain("ADMIN_SECRET=keep-me");
      expect(saved).toContain("DATABASE_URL=postgres://example");
      expect(saved).toContain("SYNC_INTERVAL_HOURS=12");
      expect(saved).toContain("GITHUB_TOKEN=ghp_testtoken123");
      expect(saved).toContain("NVD_API_KEY=nvd-keyinjected");

      const view = getLocalSettingsView();
      expect(view.syncIntervalHours).toBe(12);
      expect(view.hasGithubToken).toBe(true);
      expect(view.hasNvdApiKey).toBe(true);
      expect(JSON.stringify(view)).not.toContain("ghp_testtoken123");
      expect(JSON.stringify(view)).not.toContain("nvd-keyinjected");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

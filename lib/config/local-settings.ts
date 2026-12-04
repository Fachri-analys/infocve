import "server-only";

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { validateWebhookUrl } from "@/lib/notifications/notification-engine";

export interface LocalSettingsView {
  syncAutoEnabled: boolean;
  syncIntervalHours: number;
  syncMaxItemsPerRun: number;
  notificationsEnabled: boolean;
  notificationWebhookUrl: string;
  notificationWatchVendors: string;
  notificationKevOnly: boolean;
  translationUrl: string;
  dependencyScanRetentionDays: number;
  hasNvdApiKey: boolean;
  hasGithubToken: boolean;
  hasTranslationApiKey: boolean;
}

export interface LocalSettingsUpdateInput {
  syncAutoEnabled?: boolean;
  syncIntervalHours?: number;
  syncMaxItemsPerRun?: number;
  notificationsEnabled?: boolean;
  notificationWebhookUrl?: string;
  notificationWatchVendors?: string;
  notificationKevOnly?: boolean;
  translationUrl?: string;
  dependencyScanRetentionDays?: number;
  nvdApiKey?: string;
  clearNvdApiKey?: boolean;
  githubToken?: string;
  clearGithubToken?: boolean;
  translationApiKey?: string;
  clearTranslationApiKey?: boolean;
}

const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

export function extractHostname(hostHeader: string | null | undefined): string {
  const raw = (hostHeader ?? "").split(",")[0]?.trim().toLowerCase() ?? "";
  if (!raw) return "";
  if (raw.startsWith("[")) {
    const endBracket = raw.indexOf("]");
    return endBracket >= 0 ? raw.slice(0, endBracket + 1) : raw;
  }
  const colonIdx = raw.indexOf(":");
  return colonIdx >= 0 ? raw.slice(0, colonIdx) : raw;
}

/**
 * Local settings UI and API are strictly restricted to local development on localhost.
 * Any production, preview, proxied, or remote host request must be treated as 404.
 */
export function isLocalOnlyEnvironment(
  hostHeader: string | null | undefined,
  forwardedHost?: string | null,
  forwardedFor?: string | null
): boolean {
  if (process.env.NODE_ENV !== "development") return false;
  if (process.env.VERCEL === "1" || Boolean(process.env.VERCEL_ENV)) return false;
  if (forwardedHost && !LOCAL_HOSTNAMES.has(extractHostname(forwardedHost))) return false;
  if (forwardedFor && !LOCAL_HOSTNAMES.has(extractHostname(forwardedFor))) return false;
  return LOCAL_HOSTNAMES.has(extractHostname(hostHeader));
}

/** Rejects cross-site CSRF requests to mutating localhost-only endpoints. */
export function isSameOriginLocalRequest(request: Request): boolean {
  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();
  if (!contentType.startsWith("application/json")) return false;

  const fetchSite = (request.headers.get("sec-fetch-site") ?? "").toLowerCase();
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") return false;

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const parsed = new URL(origin);
      if (!LOCAL_HOSTNAMES.has(parsed.hostname.toLowerCase())) return false;
    } catch {
      return false;
    }
  }
  return true;
}

export function getLocalSettingsView(): LocalSettingsView {
  return {
    syncAutoEnabled: process.env.SYNC_AUTO_ENABLED !== "false" && process.env.SYNC_AUTO_ENABLED !== "0",
    syncIntervalHours: Math.max(1, parseInt(process.env.SYNC_INTERVAL_HOURS || "6", 10) || 6),
    syncMaxItemsPerRun: Math.max(10, parseInt(process.env.SYNC_MAX_ITEMS_PER_RUN || "100", 10) || 100),
    notificationsEnabled: process.env.NOTIFICATIONS_ENABLED === "true" || process.env.NOTIFICATIONS_ENABLED === "1",
    notificationWebhookUrl: process.env.NOTIFICATION_WEBHOOK_URL?.trim() ?? "",
    notificationWatchVendors: process.env.NOTIFICATION_WATCH_VENDORS?.trim() ?? "",
    notificationKevOnly: process.env.NOTIFICATION_KEV_ONLY === "true" || process.env.NOTIFICATION_KEV_ONLY === "1",
    translationUrl: process.env.INFOCVE_TRANSLATION_URL?.trim() ?? "",
    dependencyScanRetentionDays: Math.max(1, parseInt(process.env.DEPENDENCY_SCAN_RETENTION_DAYS || "30", 10) || 30),
    hasNvdApiKey: Boolean(process.env.NVD_API_KEY?.trim()),
    hasGithubToken: Boolean(process.env.GITHUB_TOKEN?.trim()),
    hasTranslationApiKey: Boolean(process.env.INFOCVE_TRANSLATION_API_KEY?.trim()),
  };
}

function sanitizeEnvValue(value: string): string {
  return value.replaceAll(/[\r\n\0]/g, "").trim();
}

function formatEnvLine(key: string, value: string): string {
  const clean = sanitizeEnvValue(value);
  if (!clean) return `${key}=`;
  const needsQuotes = /[\s#"'`]/.test(clean);
  if (!needsQuotes) return `${key}=${clean}`;
  return `${key}="${clean.replaceAll('"', '\\"')}"`;
}

export function validateLocalSettingsInput(input: LocalSettingsUpdateInput): {
  ok: true;
  envUpdates: Record<string, string>;
} | {
  ok: false;
  error: string;
} {
  const envUpdates: Record<string, string> = {};

  if (input.syncAutoEnabled !== undefined) {
    envUpdates.SYNC_AUTO_ENABLED = input.syncAutoEnabled ? "true" : "false";
  }

  if (input.syncIntervalHours !== undefined) {
    const hours = Math.floor(Number(input.syncIntervalHours));
    if (!Number.isFinite(hours) || hours < 1 || hours > 168) {
      return { ok: false, error: "Interval sinkronisasi harus antara 1 sampai 168 jam." };
    }
    envUpdates.SYNC_INTERVAL_HOURS = String(hours);
  }

  if (input.syncMaxItemsPerRun !== undefined) {
    const maxItems = Math.floor(Number(input.syncMaxItemsPerRun));
    if (!Number.isFinite(maxItems) || maxItems < 10 || maxItems > 2000) {
      return { ok: false, error: "Batas maksimal CVE per sinkronisasi harus antara 10 sampai 2000." };
    }
    envUpdates.SYNC_MAX_ITEMS_PER_RUN = String(maxItems);
  }

  if (input.notificationsEnabled !== undefined) {
    envUpdates.NOTIFICATIONS_ENABLED = input.notificationsEnabled ? "true" : "false";
  }

  if (input.notificationWebhookUrl !== undefined) {
    const webhookUrl = sanitizeEnvValue(input.notificationWebhookUrl);
    if (webhookUrl) {
      const check = validateWebhookUrl(webhookUrl);
      if (!check.valid) return { ok: false, error: check.error ?? "URL webhook tidak valid." };
    }
    envUpdates.NOTIFICATION_WEBHOOK_URL = webhookUrl;
  }

  if (input.notificationWatchVendors !== undefined) {
    const cleaned = sanitizeEnvValue(input.notificationWatchVendors)
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 50)
      .join(", ");
    envUpdates.NOTIFICATION_WATCH_VENDORS = cleaned;
  }

  if (input.notificationKevOnly !== undefined) {
    envUpdates.NOTIFICATION_KEV_ONLY = input.notificationKevOnly ? "true" : "false";
  }

  if (input.translationUrl !== undefined) {
    const translationUrl = sanitizeEnvValue(input.translationUrl);
    if (translationUrl) {
      try {
        const parsed = new URL(translationUrl);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          return { ok: false, error: "URL terjemahan harus menggunakan protokol HTTP atau HTTPS." };
        }
      } catch {
        return { ok: false, error: "Format URL terjemahan tidak valid." };
      }
    }
    envUpdates.INFOCVE_TRANSLATION_URL = translationUrl;
  }

  if (input.dependencyScanRetentionDays !== undefined) {
    const days = Math.floor(Number(input.dependencyScanRetentionDays));
    if (!Number.isFinite(days) || days < 1 || days > 365) {
      return { ok: false, error: "Retensi riwayat scan harus antara 1 sampai 365 hari." };
    }
    envUpdates.DEPENDENCY_SCAN_RETENTION_DAYS = String(days);
  }

  if (input.clearNvdApiKey) envUpdates.NVD_API_KEY = "";
  else if (input.nvdApiKey !== undefined && sanitizeEnvValue(input.nvdApiKey)) {
    envUpdates.NVD_API_KEY = sanitizeEnvValue(input.nvdApiKey);
  }

  if (input.clearGithubToken) envUpdates.GITHUB_TOKEN = "";
  else if (input.githubToken !== undefined && sanitizeEnvValue(input.githubToken)) {
    envUpdates.GITHUB_TOKEN = sanitizeEnvValue(input.githubToken);
  }

  if (input.clearTranslationApiKey) envUpdates.INFOCVE_TRANSLATION_API_KEY = "";
  else if (input.translationApiKey !== undefined && sanitizeEnvValue(input.translationApiKey)) {
    envUpdates.INFOCVE_TRANSLATION_API_KEY = sanitizeEnvValue(input.translationApiKey);
  }

  return { ok: true, envUpdates };
}

export async function persistEnvLocalUpdates(
  envUpdates: Record<string, string>,
  envPath = path.join(process.cwd(), ".env.local")
): Promise<void> {
  let existing = "";
  try {
    existing = await readFile(/*turbopackIgnore: true*/ envPath, "utf8");
  } catch {
    existing = "";
  }

  const lines = existing ? existing.split(/\r?\n/) : [];
  const remaining = new Map(Object.entries(envUpdates));

  const nextLines = lines.map((line) => {
    const activeMatch = line.match(/^([A-Z0-9_]+)\s*=/);
    if (activeMatch && remaining.has(activeMatch[1]!)) {
      const key = activeMatch[1]!;
      const value = remaining.get(key)!;
      remaining.delete(key);
      return formatEnvLine(key, value);
    }
    const commentedMatch = line.match(/^#\s*([A-Z0-9_]+)\s*=/);
    if (commentedMatch && remaining.has(commentedMatch[1]!)) {
      const key = commentedMatch[1]!;
      const value = remaining.get(key)!;
      if (value) {
        remaining.delete(key);
        return formatEnvLine(key, value);
      }
    }
    return line;
  });

  if (remaining.size > 0) {
    if (nextLines.length > 0 && nextLines[nextLines.length - 1] !== "") nextLines.push("");
    for (const [key, value] of remaining.entries()) {
      nextLines.push(formatEnvLine(key, value));
    }
  }

  await writeFile(/*turbopackIgnore: true*/ envPath, `${nextLines.join("\n").replace(/\n+$/, "")}\n`, "utf8");

  for (const [key, value] of Object.entries(envUpdates)) {
    if (value) process.env[key] = value;
    else delete process.env[key];
  }
}

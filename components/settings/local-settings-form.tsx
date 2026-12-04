"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, LoaderCircle, RefreshCw, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import type { LocalSettingsView } from "@/lib/config/local-settings";

const INPUT_CLASS =
  "h-10 w-full rounded-md border border-border bg-background/60 px-3 text-sm text-foreground transition-colors hover:border-border-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function LocalSettingsForm({ initialSettings }: { initialSettings: LocalSettingsView }) {
  const [settings, setSettings] = useState<LocalSettingsView>(initialSettings);
  const [nvdApiKey, setNvdApiKey] = useState("");
  const [clearNvdApiKey, setClearNvdApiKey] = useState(false);
  const [githubToken, setGithubToken] = useState("");
  const [clearGithubToken, setClearGithubToken] = useState(false);
  const [translationApiKey, setTranslationApiKey] = useState("");
  const [clearTranslationApiKey, setClearTranslationApiKey] = useState(false);
  const [busy, setBusy] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/local-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          syncAutoEnabled: settings.syncAutoEnabled,
          syncIntervalHours: settings.syncIntervalHours,
          syncMaxItemsPerRun: settings.syncMaxItemsPerRun,
          notificationsEnabled: settings.notificationsEnabled,
          notificationWebhookUrl: settings.notificationWebhookUrl,
          notificationWatchVendors: settings.notificationWatchVendors,
          notificationKevOnly: settings.notificationKevOnly,
          translationUrl: settings.translationUrl,
          dependencyScanRetentionDays: settings.dependencyScanRetentionDays,
          nvdApiKey: nvdApiKey || undefined,
          clearNvdApiKey,
          githubToken: githubToken || undefined,
          clearGithubToken,
          translationApiKey: translationApiKey || undefined,
          clearTranslationApiKey,
        }),
      });
      const payload = (await response.json()) as { settings?: LocalSettingsView; message?: string; error?: string };
      if (!response.ok || !payload.settings) {
        throw new Error(payload.error ?? "Pengaturan gagal disimpan.");
      }
      setSettings(payload.settings);
      setNvdApiKey("");
      setClearNvdApiKey(false);
      setGithubToken("");
      setClearGithubToken(false);
      setTranslationApiKey("");
      setClearTranslationApiKey(false);
      setNotice(payload.message ?? "Pengaturan tersimpan.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Pengaturan gagal disimpan.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSyncNow() {
    if (syncing || busy) return;
    setSyncing(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/local-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "syncNow" }),
      });
      const payload = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) throw new Error(payload.error ?? "Sinkronisasi gagal dijalankan.");
      setNotice(payload.message ?? "Sinkronisasi selesai.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sinkronisasi gagal dijalankan.");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="flex gap-3 rounded-lg border border-severity-high/30 bg-severity-high/10 p-4 text-sm text-foreground" role="alert">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-severity-high-fg" />
          <p>{error}</p>
        </div>
      )}
      {notice && (
        <div className="flex gap-3 rounded-lg border border-border bg-surface p-4 text-sm text-foreground" role="status">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" />
          <p>{notice}</p>
        </div>
      )}

      <Card className="border-t-2 border-t-accent">
        <CardHeader>
          <p className="eyebrow text-[10px]">01 / Jadwal Otomatis</p>
          <CardTitle className="mt-1">Sinkronisasi CVE Terbaru</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-foreground">
            <input
              type="checkbox"
              checked={settings.syncAutoEnabled}
              onChange={(e) => setSettings((s) => ({ ...s, syncAutoEnabled: e.target.checked }))}
              className="size-4 shrink-0 rounded border-border accent-accent focus-visible:ring-2 focus-visible:ring-ring"
            />
            Aktifkan sinkronisasi otomatis di background server
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="syncIntervalHours" className="mb-2 block">
                Interval Sinkronisasi (jam)
              </Label>
              <input
                id="syncIntervalHours"
                type="number"
                min={1}
                max={168}
                value={settings.syncIntervalHours}
                onChange={(e) => setSettings((s) => ({ ...s, syncIntervalHours: Number(e.target.value) || 1 }))}
                className={INPUT_CLASS}
              />
              <p className="mt-1.5 text-xs text-muted-foreground">Mengambil CVE dari X jam terakhir (1–168 jam).</p>
            </div>

            <div>
              <Label htmlFor="syncMaxItemsPerRun" className="mb-2 block">
                Batas Maksimal CVE per Sesi
              </Label>
              <input
                id="syncMaxItemsPerRun"
                type="number"
                min={10}
                max={2000}
                value={settings.syncMaxItemsPerRun}
                onChange={(e) => setSettings((s) => ({ ...s, syncMaxItemsPerRun: Number(e.target.value) || 10 }))}
                className={INPUT_CLASS}
              />
              <p className="mt-1.5 text-xs text-muted-foreground">Mencegah database kebanjiran dalam sekali tarik (10–2000).</p>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <Button type="button" variant="outline" size="sm" disabled={syncing || busy} onClick={() => void handleSyncNow()}>
              {syncing ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <RefreshCw aria-hidden="true" />}
              {syncing ? "Menyinkronkan…" : "Sinkronkan Sekarang"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <p className="eyebrow text-[10px]">02 / Peringatan</p>
          <CardTitle className="mt-1">Notifikasi &amp; Webhook</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-foreground">
            <input
              type="checkbox"
              checked={settings.notificationsEnabled}
              onChange={(e) => setSettings((s) => ({ ...s, notificationsEnabled: e.target.checked }))}
              className="size-4 shrink-0 rounded border-border accent-accent focus-visible:ring-2 focus-visible:ring-ring"
            />
            Aktifkan notifikasi webhook untuk CVE Kritis &amp; CISA KEV baru
          </label>
          <div>
            <Label htmlFor="notificationWebhookUrl" className="mb-2 block">
              Webhook URL (HTTPS)
            </Label>
            <input
              id="notificationWebhookUrl"
              type="url"
              placeholder="https://discord.com/api/webhooks/..."
              value={settings.notificationWebhookUrl}
              onChange={(e) => setSettings((s) => ({ ...s, notificationWebhookUrl: e.target.value }))}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <Label htmlFor="notificationWatchVendors" className="mb-2 block">
              Filter Vendor / Produk Dipantau (opsional)
            </Label>
            <input
              id="notificationWatchVendors"
              type="text"
              placeholder="contoh: nginx, postgresql, laravel, nextjs"
              value={settings.notificationWatchVendors}
              onChange={(e) => setSettings((s) => ({ ...s, notificationWatchVendors: e.target.value }))}
              className={INPUT_CLASS}
            />
            <p className="mt-1.5 text-xs text-muted-foreground">Pisahkan dengan koma. Kosongkan untuk menerima semua CVE.</p>
          </div>
          <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-foreground">
            <input
              type="checkbox"
              checked={settings.notificationKevOnly}
              onChange={(e) => setSettings((s) => ({ ...s, notificationKevOnly: e.target.checked }))}
              className="size-4 shrink-0 rounded border-border accent-accent focus-visible:ring-2 focus-visible:ring-ring"
            />
            Hanya kirim notifikasi jika termasuk CISA KEV (eksploitasi aktif)
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <p className="eyebrow text-[10px]">03 / Integrasi</p>
          <CardTitle className="mt-1">Kunci API Opsional</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <SecretField
            id="nvdApiKey"
            label="NVD API Key"
            hasValue={settings.hasNvdApiKey}
            value={nvdApiKey}
            clearChecked={clearNvdApiKey}
            onChange={setNvdApiKey}
            onClearChange={setClearNvdApiKey}
            hint="Meningkatkan batas NVD menjadi 50 req / 30 detik."
          />
          <SecretField
            id="githubToken"
            label="GitHub Token (GHSA)"
            hasValue={settings.hasGithubToken}
            value={githubToken}
            clearChecked={clearGithubToken}
            onChange={setGithubToken}
            onClearChange={setClearGithubToken}
            hint="Memperkaya advisori paket open-source GitHub."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <p className="eyebrow text-[10px]">04 / Terjemahan &amp; Retensi</p>
          <CardTitle className="mt-1">Layanan Tambahan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="translationUrl" className="mb-2 block">
                URL Provider Terjemahan (LibreTranslate)
              </Label>
              <input
                id="translationUrl"
                type="url"
                placeholder="https://translate.internal.example/translate"
                value={settings.translationUrl}
                onChange={(e) => setSettings((s) => ({ ...s, translationUrl: e.target.value }))}
                className={INPUT_CLASS}
              />
            </div>
            <SecretField
              id="translationApiKey"
              label="Translation API Key"
              hasValue={settings.hasTranslationApiKey}
              value={translationApiKey}
              clearChecked={clearTranslationApiKey}
              onChange={setTranslationApiKey}
              onClearChange={setClearTranslationApiKey}
            />
          </div>

          <div className="max-w-xs">
            <Label htmlFor="dependencyScanRetentionDays" className="mb-2 block">
              Retensi Riwayat Scan (hari)
            </Label>
            <input
              id="dependencyScanRetentionDays"
              type="number"
              min={1}
              max={365}
              value={settings.dependencyScanRetentionDays}
              onChange={(e) => setSettings((s) => ({ ...s, dependencyScanRetentionDays: Number(e.target.value) || 30 }))}
              className={INPUT_CLASS}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-3 border-t border-border pt-5">
        <Button type="submit" disabled={busy || syncing}>
          {busy ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
          {busy ? "Menyimpan…" : "Simpan Pengaturan"}
        </Button>
      </div>
    </form>
  );
}

function SecretField({
  id,
  label,
  hasValue,
  value,
  clearChecked,
  onChange,
  onClearChange,
  hint,
}: {
  id: string;
  label: string;
  hasValue: boolean;
  value: string;
  clearChecked: boolean;
  onChange: (next: string) => void;
  onClearChange: (next: boolean) => void;
  hint?: string;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        <span className="data-tag text-[11px] text-muted-foreground">{hasValue ? "Tersimpan" : "Kosong"}</span>
      </div>
      <input
        id={id}
        type="password"
        autoComplete="off"
        disabled={clearChecked}
        placeholder={hasValue ? "•••••••• (biarkan kosong jika tetap)" : "Masukkan kunci baru"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={INPUT_CLASS}
      />
      {hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
      {hasValue && (
        <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={clearChecked}
            onChange={(e) => onClearChange(e.target.checked)}
            className="size-3.5 rounded border-border accent-accent"
          />
          Hapus nilai tersimpan
        </label>
      )}
    </div>
  );
}

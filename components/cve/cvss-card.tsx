import { Gauge } from "lucide-react";

import type {
  AttackComplexity,
  AttackVector,
  CVSSMetrics,
  ImpactValue,
  PrivilegesRequired,
  ScopeValue,
  UserInteraction,
} from "@/types/cve";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SeverityBadge } from "@/components/cve/severity-badge";
import { formatCvssScore } from "@/utils/format";
import {
  attackComplexityLabel,
  attackRequirementsLabel,
  attackVectorLabel,
  cvssMetricInfo,
  impactLabel,
  privilegesRequiredLabel,
  scopeLabel,
  userInteractionLabel,
} from "@/lib/cvss-explanations";
import { cn } from "@/lib/utils";

function MetricRow({ label, value, explanation }: { label: string; value: string; explanation: string }) {
  return (
    <div className="flex flex-col gap-1.5 border-b border-border/60 py-3.5 last:border-none sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <div className="sm:w-52 sm:shrink-0">
        <span className="text-sm font-medium text-foreground block">{label}</span>
        <span className="data-tag mt-0.5 inline-block text-xs font-semibold text-accent">{value}</span>
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground sm:flex-1">{explanation}</p>
    </div>
  );
}

/** Score gauge: a 5-segment bar echoing the severity scale, doubling as this app's visual signature for "measurement". */
function ScoreMeter({ score }: { score: number }) {
  const filled = score <= 0 ? 0 : Math.max(1, Math.round((score / 10) * 5));
  return (
    <div className="flex items-center gap-1" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={cn(
            "h-1.5 w-6 rounded-full transition-colors",
            i < filled ? "bg-accent" : "bg-surface-hover"
          )}
        />
      ))}
    </div>
  );
}

export function CVSSCard({ cvss }: { cvss: CVSSMetrics }) {
  const isV4 = cvss.version === "4.0";

  const getAttackVector = (av: AttackVector) => attackVectorLabel[av] ?? { label: av || "Lokal", explanation: "Vektor serangan tidak terdefinisi." };
  const getAttackComplexity = (ac: AttackComplexity) => attackComplexityLabel[ac] ?? { label: ac || "Rendah", explanation: "Kompleksitas serangan tidak terdefinisi." };
  const getPrivilegesRequired = (pr: PrivilegesRequired) => privilegesRequiredLabel[pr] ?? { label: pr || "Tidak Ada", explanation: "Hak akses tidak terdefinisi." };
  const getUserInteraction = (ui: UserInteraction) => userInteractionLabel[ui] ?? { label: ui || "Tidak Perlu", explanation: "Interaksi pengguna tidak terdefinisi." };
  const getScope = (sc: ScopeValue) => scopeLabel[sc] ?? { label: sc || "Tidak Didefinisikan", explanation: "Cakupan tidak terdefinisi." };
  const getImpact = (val?: ImpactValue | string) => (val && val in impactLabel) ? impactLabel[val as ImpactValue] : { label: val || "Tidak Ada", explanation: "Dampak belum didefinisikan atau tidak tersedia." };
  const getAttackRequirements = (ar?: "NONE" | "PRESENT") => (ar && ar in attackRequirementsLabel) ? attackRequirementsLabel[ar] : { label: ar || "Tidak Ada", explanation: "Tidak ada prasyarat khusus." };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <CardTitle className="flex items-center gap-2">
            <Gauge className="size-4 text-accent" />
            Skor CVSS {cvss.version}
          </CardTitle>
          <SeverityBadge severity={cvss.severity} />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface-hover/50 px-4 py-3">
          <div>
            <p className="data-tag text-2xl font-medium text-foreground">{formatCvssScore(cvss.baseScore)}</p>
            <p className="text-xs text-muted-foreground">dari skala 0.0 – 10.0</p>
          </div>
          <ScoreMeter score={cvss.baseScore} />
        </div>

        <p className="data-tag rounded-lg border border-border bg-surface-hover/30 px-3 py-2 text-xs text-muted-foreground break-all">
          {cvss.vectorString}
        </p>

        <div className="pt-1">
          <MetricRow label="Attack Vector" value={getAttackVector(cvss.attackVector).label} explanation={getAttackVector(cvss.attackVector).explanation} />
          <MetricRow label="Attack Complexity" value={getAttackComplexity(cvss.attackComplexity).label} explanation={getAttackComplexity(cvss.attackComplexity).explanation} />
          {isV4 && cvss.attackRequirements && (
            <MetricRow
              label="Attack Requirements"
              value={getAttackRequirements(cvss.attackRequirements).label}
              explanation={getAttackRequirements(cvss.attackRequirements).explanation}
            />
          )}
          <MetricRow label="Privileges Required" value={getPrivilegesRequired(cvss.privilegesRequired).label} explanation={getPrivilegesRequired(cvss.privilegesRequired).explanation} />
          <MetricRow label="User Interaction" value={getUserInteraction(cvss.userInteraction).label} explanation={getUserInteraction(cvss.userInteraction).explanation} />
          {!isV4 && (
            <MetricRow label="Scope" value={getScope(cvss.scope).label} explanation={getScope(cvss.scope).explanation} />
          )}

          {isV4 && cvss.vulnerableSystemImpact && (cvss.vulnerableSystemImpact.confidentiality || cvss.vulnerableSystemImpact.integrity || cvss.vulnerableSystemImpact.availability) ? (
            <>
              <div className="mt-4 mb-2 text-xs font-semibold uppercase tracking-wider text-accent">
                Vulnerable System Impact (Sistem Rentan Utama)
              </div>
              <MetricRow
                label="Confidentiality (VC)"
                value={getImpact(cvss.vulnerableSystemImpact.confidentiality).label}
                explanation="Dampak kerahasiaan pada sistem rentan utama."
              />
              <MetricRow
                label="Integrity (VI)"
                value={getImpact(cvss.vulnerableSystemImpact.integrity).label}
                explanation="Dampak integritas pada sistem rentan utama."
              />
              <MetricRow
                label="Availability (VA)"
                value={getImpact(cvss.vulnerableSystemImpact.availability).label}
                explanation="Dampak ketersediaan pada sistem rentan utama."
              />
            </>
          ) : null}

          {isV4 && cvss.subsequentSystemImpact && (cvss.subsequentSystemImpact.confidentiality || cvss.subsequentSystemImpact.integrity || cvss.subsequentSystemImpact.availability) ? (
            <>
              <div className="mt-4 mb-2 text-xs font-semibold uppercase tracking-wider text-accent">
                Subsequent System Impact (Sistem Lanjutan)
              </div>
              <MetricRow
                label="Confidentiality (SC)"
                value={getImpact(cvss.subsequentSystemImpact.confidentiality).label}
                explanation="Dampak kerahasiaan pada sistem sekunder/lanjutan."
              />
              <MetricRow
                label="Integrity (SI)"
                value={getImpact(cvss.subsequentSystemImpact.integrity).label}
                explanation="Dampak integritas pada sistem sekunder/lanjutan."
              />
              <MetricRow
                label="Availability (SA)"
                value={getImpact(cvss.subsequentSystemImpact.availability).label}
                explanation="Dampak ketersediaan pada sistem sekunder/lanjutan."
              />
            </>
          ) : null}

          {!isV4 && (
            <>
              <MetricRow
                label={cvssMetricInfo.confidentiality.label}
                value={getImpact(cvss.confidentialityImpact).label}
                explanation={cvssMetricInfo.confidentiality.description}
              />
              <MetricRow
                label={cvssMetricInfo.integrity.label}
                value={getImpact(cvss.integrityImpact).label}
                explanation={cvssMetricInfo.integrity.description}
              />
              <MetricRow
                label={cvssMetricInfo.availability.label}
                value={getImpact(cvss.availabilityImpact).label}
                explanation={cvssMetricInfo.availability.description}
              />
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

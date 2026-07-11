import type { ReportFormData, ReportSeverity, RiskAssessment } from "../types/domain";

const keywordSignals: Array<{ pattern: RegExp; label: string; weight: number }> = [
  { pattern: /\b(knife|gun|weapon|blade|rod)\b/i, label: "Weapon mention", weight: 30 },
  { pattern: /\b(suicide|self-harm|kill myself|end my life)\b/i, label: "Suicide or self-harm threat", weight: 35 },
  { pattern: /\b(fracture|bleeding|unconscious|severe injury|hospital)\b/i, label: "Severe injury", weight: 25 },
  { pattern: /\b(locked|confined|trapped|held)\b/i, label: "Confinement", weight: 18 },
  { pattern: /\b(blackmail|video leak|photo leak|extort)\b/i, label: "Blackmail or coercion", weight: 20 },
  { pattern: /\b(sexual|molest|assaulted sexually|inappropriate touch)\b/i, label: "Sexual violence signal", weight: 32 },
  { pattern: /\b(group|gang|many seniors|mob)\b/i, label: "Group attack signal", weight: 16 },
  { pattern: /\b(retaliate|revenge|threatened after reporting)\b/i, label: "Retaliation threat", weight: 20 }
];

function severityFromScore(score: number): ReportSeverity {
  if (score >= 80) return "Critical";
  if (score >= 55) return "High";
  if (score >= 30) return "Medium";
  return "Low";
}

export function assessRisk(form: ReportFormData): RiskAssessment {
  let score = 10;
  const signals: string[] = [];
  const text = `${form.title} ${form.description} ${form.accusedDetails} ${form.witnessDetails}`;

  if (form.immediateDanger) {
    score += 35;
    signals.push("Immediate danger");
  }
  if (form.physicalHarm || form.category === "Physical ragging") {
    score += 22;
    signals.push("Physical assault or harm");
  }
  if (form.threats || form.category === "Threat/intimidation") {
    score += 18;
    signals.push("Threat or intimidation");
  }
  if (form.repeated) {
    score += 16;
    signals.push("Repeated targeting");
  }
  if (form.category === "Sexual harassment") {
    score += 25;
    signals.push("Sexual harassment category");
  }
  if (form.category === "Cyber harassment" || form.category === "Financial coercion") {
    score += 10;
    signals.push(`${form.category} category`);
  }

  keywordSignals.forEach((signal) => {
    if (signal.pattern.test(text)) {
      score += signal.weight;
      signals.push(signal.label);
    }
  });

  const boundedScore = Math.min(100, Math.max(0, score));
  const severity = severityFromScore(boundedScore);
  const priority =
    severity === "Critical"
      ? "Immediate committee review and student safety contact"
      : severity === "High"
        ? "Same-day committee review"
        : severity === "Medium"
          ? "Review within one working day"
          : "Routine review with supportive follow-up";

  return {
    score: boundedScore,
    severity,
    signals: [...new Set(signals)],
    priority,
    summary:
      "Decision-support triage based on structured indicators and risk keywords. It does not determine guilt or replace human review.",
    humanReviewRequired: boundedScore >= 30
  };
}

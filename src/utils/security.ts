import { evidenceConfig } from "../lib/constants";

export function escapeText(value: string): string {
  return value.replace(/[<>&"']/g, (char) => {
    const replacements: Record<string, string> = {
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      '"': "&quot;",
      "'": "&#039;"
    };
    return replacements[char] ?? char;
  });
}

export function generateTrackingCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(14);
  crypto.getRandomValues(bytes);
  const raw = Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
  return `SC-${raw.slice(0, 4)}-${raw.slice(4, 9)}-${raw.slice(9)}`;
}

export function validateEvidenceFile(file: File): string | null {
  if (!evidenceConfig.allowedMimeTypes.includes(file.type)) {
    return "Only PNG, JPEG, WEBP, and PDF evidence files are accepted.";
  }
  if (file.size > evidenceConfig.maxBytes) {
    return "Evidence files must be 10 MB or smaller.";
  }
  return null;
}

export function makeStoragePath(reportId: string, fileName: string): string {
  const safeName = fileName.toLowerCase().replace(/[^a-z0-9._-]+/g, "-");
  return `reports/${reportId}/${crypto.randomUUID()}-${safeName}`;
}

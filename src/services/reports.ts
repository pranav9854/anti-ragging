import { supabase } from "../lib/supabaseClient";
import type {
  IncidentReport,
  ReportFormData,
  SafetyCheckin,
  SosAlert,
  WitnessStatement
} from "../types/domain";
import { generateTrackingCode, makeStoragePath, validateEvidenceFile } from "../utils/security";
import { demoReports } from "./mockData";
import { assessRisk } from "./triage";

const REPORTS_KEY = "safecampus.reports";
const SOS_KEY = "safecampus.sos";
const WITNESS_KEY = "safecampus.witness";
const CHECKIN_KEY = "safecampus.checkins";

function readList<T>(key: string, fallback: T[]): T[] {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T[];
  } catch {
    return fallback;
  }
}

function writeList<T>(key: string, value: T[]): void {
  localStorage.setItem(key, JSON.stringify(value));
}

type ReportRow = {
  id: string;
  public_tracking_code: string;
  is_anonymous: boolean;
  title: string;
  description: string;
  category: IncidentReport["category"];
  incident_date: string;
  incident_time: string | null;
  campus_zone: IncidentReport["campusZone"];
  location_detail: string | null;
  physical_harm: boolean;
  threats: boolean;
  repeated: boolean;
  immediate_danger: boolean;
  status: IncidentReport["status"];
  severity: IncidentReport["risk"]["severity"];
  risk_score: number;
  created_at: string;
  updated_at: string;
  risk_assessments?: Array<{
    score: number;
    severity: IncidentReport["risk"]["severity"];
    signals: string[];
    priority: string;
    summary: string;
    human_review_required: boolean;
  }>;
};

export async function listReports(): Promise<IncidentReport[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from("reports")
      .select("*, risk_assessments(*)")
      .order("created_at", { ascending: false });
    if (!error && data) {
      return (data as ReportRow[]).map((row) => ({
        id: row.id,
        publicTrackingCode: row.public_tracking_code,
        reportingMode: row.is_anonymous ? "anonymous" : "identified",
        title: row.title,
        description: row.description,
        category: row.category,
        incidentDate: row.incident_date,
        incidentTime: row.incident_time ?? "",
        campusZone: row.campus_zone,
        locationDetail: row.location_detail ?? "",
        accusedDetails: "",
        witnessDetails: "",
        physicalHarm: row.physical_harm,
        threats: row.threats,
        repeated: row.repeated,
        immediateDanger: row.immediate_danger,
        reporterName: "",
        reporterEmail: "",
        reporterPhone: "",
        consent: true,
        status: row.status,
        risk: {
          score: row.risk_assessments?.[0]?.score ?? row.risk_score,
          severity: row.risk_assessments?.[0]?.severity ?? row.severity,
          signals: row.risk_assessments?.[0]?.signals ?? [],
          priority: row.risk_assessments?.[0]?.priority ?? "Review required",
          summary: row.risk_assessments?.[0]?.summary ?? "Decision support only.",
          humanReviewRequired: row.risk_assessments?.[0]?.human_review_required ?? true
        },
        createdAt: row.created_at,
        updatedAt: row.updated_at
      }));
    }
  }
  return readList(REPORTS_KEY, demoReports);
}

export async function submitReport(form: ReportFormData, files: File[] = []): Promise<IncidentReport> {
  const risk = assessRisk(form);
  const userResult = supabase && form.reportingMode === "identified" ? await supabase.auth.getUser() : null;
  const reporterId = userResult?.data.user?.id ?? null;
  if (form.reportingMode === "identified" && supabase && !reporterId) {
    throw new Error("Please log in before submitting an identified report.");
  }
  const report: IncidentReport = {
    ...form,
    id: crypto.randomUUID(),
    publicTrackingCode: generateTrackingCode(),
    status: "Submitted",
    risk,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    evidenceFiles: []
  };

  if (files.length > 0) {
    const firstError = files.map(validateEvidenceFile).find(Boolean);
    if (firstError) throw new Error(firstError);
  }

  if (supabase) {
    const { error } = await supabase.from("reports").insert({
      id: report.id,
      reporter_id: reporterId,
      public_tracking_code: report.publicTrackingCode,
      is_anonymous: form.reportingMode === "anonymous",
      title: form.title,
      description: form.description,
      category: form.category,
      incident_date: form.incidentDate,
      incident_time: form.incidentTime || null,
      campus_zone: form.campusZone,
      location_detail: form.locationDetail,
      physical_harm: form.physicalHarm,
      threats: form.threats,
      repeated: form.repeated,
      immediate_danger: form.immediateDanger,
      status: report.status,
      severity: risk.severity,
      risk_score: risk.score
    });
    if (error) throw new Error(error.message);

    const riskInsert = await supabase.from("risk_assessments").insert({
      report_id: report.id,
      score: risk.score,
      severity: risk.severity,
      signals: risk.signals,
      priority: risk.priority,
      summary: risk.summary,
      human_review_required: risk.humanReviewRequired
    });
    if (riskInsert.error) {
      console.warn("Risk assessment detail insert skipped:", riskInsert.error.message);
    }

    if (form.reportingMode === "identified") {
      const privateInsert = await supabase.from("report_private_details").insert({
        report_id: report.id,
        reporter_name: form.reporterName,
        reporter_email: form.reporterEmail,
        reporter_phone: form.reporterPhone,
        accused_details: form.accusedDetails,
        witness_details: form.witnessDetails
      });
      if (privateInsert.error) {
        throw new Error("Report was created, but private contact details could not be saved.");
      }
    }

    for (const file of files) {
      const storagePath = makeStoragePath(report.id, file.name);
      const upload = await supabase.storage.from("evidence").upload(storagePath, file, {
        contentType: file.type,
        upsert: false
      });
      if (!upload.error) {
        await supabase.from("evidence_files").insert({
          report_id: report.id,
          file_name: file.name,
          mime_type: file.type,
          size_bytes: file.size,
          storage_path: storagePath
        });
      }
    }
    return report;
  }

  const reports = readList(REPORTS_KEY, demoReports);
  writeList(REPORTS_KEY, [report, ...reports]);
  return report;
}

export async function trackReport(
  code: string
): Promise<Pick<IncidentReport, "publicTrackingCode" | "status" | "risk" | "createdAt" | "updatedAt"> | null> {
  if (supabase) {
    const { data, error } = await supabase.rpc("track_report_safe", { p_tracking_code: code.trim() });
    if (error || !data?.length) return null;
    const row = data[0] as {
      public_tracking_code: string;
      status: IncidentReport["status"];
      severity: IncidentReport["risk"]["severity"];
      risk_score: number;
      created_at: string;
      updated_at: string;
      public_message: string;
    };
    return {
      publicTrackingCode: row.public_tracking_code,
      status: row.status,
      risk: {
        score: row.risk_score,
        severity: row.severity,
        signals: [],
        priority: "Status lookup only",
        summary: row.public_message,
        humanReviewRequired: row.risk_score >= 30
      },
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
  const reports = await listReports();
  const found = reports.find((report) => report.publicTrackingCode.toLowerCase() === code.trim().toLowerCase());
  if (!found) return null;
  return {
    publicTrackingCode: found.publicTrackingCode,
    status: found.status,
    risk: found.risk,
    createdAt: found.createdAt,
    updatedAt: found.updatedAt
  };
}

export async function getReport(id: string): Promise<IncidentReport | undefined> {
  const reports = await listReports();
  return reports.find((report) => report.id === id);
}

export async function createSosAlert(alert: Omit<SosAlert, "id" | "createdAt" | "status">): Promise<SosAlert> {
  const created: SosAlert = { ...alert, id: crypto.randomUUID(), createdAt: new Date().toISOString(), status: "Active" };
  if (supabase) {
    await supabase.from("sos_alerts").insert({
      id: created.id,
      category: created.category,
      note: created.note,
      latitude: created.latitude ?? null,
      longitude: created.longitude ?? null,
      status: created.status
    });
  }
  const alerts = readList<SosAlert>(SOS_KEY, []);
  writeList(SOS_KEY, [created, ...alerts]);
  return created;
}

export function createWitnessStatement(statement: Omit<WitnessStatement, "id" | "createdAt">): WitnessStatement {
  const created = { ...statement, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  const statements = readList<WitnessStatement>(WITNESS_KEY, []);
  writeList(WITNESS_KEY, [created, ...statements]);
  return created;
}

export function createSafetyCheckin(checkin: Omit<SafetyCheckin, "id" | "createdAt">): SafetyCheckin {
  const created = { ...checkin, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  const checkins = readList<SafetyCheckin>(CHECKIN_KEY, []);
  writeList(CHECKIN_KEY, [created, ...checkins]);
  return created;
}

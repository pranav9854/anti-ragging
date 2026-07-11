import type {
  AuditEvent,
  IncidentReport,
  PatternFlag,
  ReportFormData,
  SafetyCheckin,
  SosAlert,
  WitnessStatement
} from "../types/domain";
import { assessRisk } from "./triage";

const base = (overrides: Partial<ReportFormData>): ReportFormData => ({
  reportingMode: "anonymous",
  title: "Demo report",
  description: "Fictional demo incident for SafeCampus AI dashboards.",
  category: "Verbal abuse",
  incidentDate: "2026-07-01",
  incidentTime: "18:30",
  campusZone: "Hostel blocks",
  locationDetail: "Demo campus zone",
  accusedDetails: "Unknown senior group",
  witnessDetails: "No witness details supplied",
  physicalHarm: false,
  threats: false,
  repeated: false,
  immediateDanger: false,
  reporterName: "",
  reporterEmail: "",
  reporterPhone: "",
  consent: true,
  ...overrides
});

function makeReport(id: string, code: string, form: ReportFormData, createdAt: string): IncidentReport {
  return {
    ...form,
    id,
    publicTrackingCode: code,
    status: id === "demo-4" ? "Investigation in Progress" : id === "demo-3" ? "Assigned" : id === "demo-2" ? "Under Review" : "Submitted",
    risk: assessRisk(form),
    createdAt,
    updatedAt: createdAt,
    assignedTo: id === "demo-4" ? "Committee Desk A" : undefined,
    internalNotes: ["Demo-only internal note restricted to authorized staff."],
    evidenceFiles: []
  };
}

export const demoReports: IncidentReport[] = [
  makeReport(
    "demo-1",
    "SC-DEMO-LOW01",
    base({
      title: "Verbal humiliation near library steps",
      category: "Verbal abuse",
      campusZone: "Academic blocks",
      description: "A junior student was mocked and repeatedly called names after evening classes."
    }),
    "2026-06-20T11:00:00.000Z"
  ),
  makeReport(
    "demo-2",
    "SC-DEMO-MED02",
    base({
      title: "Forced activity in cafeteria corridor",
      category: "Forced activity",
      campusZone: "Cafeteria",
      repeated: true,
      description: "Students were pressured to perform tasks during lunch break over several days."
    }),
    "2026-06-24T15:30:00.000Z"
  ),
  makeReport(
    "demo-3",
    "SC-DEMO-HIGH3",
    base({
      title: "Threat and blackmail in transport area",
      category: "Threat/intimidation",
      campusZone: "Transport area",
      threats: true,
      repeated: true,
      description: "A student reported threats and blackmail about sharing a video."
    }),
    "2026-07-02T09:15:00.000Z"
  ),
  makeReport(
    "demo-4",
    "SC-DEMO-CRIT4",
    base({
      title: "Physical assault reported in hostel block",
      category: "Physical ragging",
      campusZone: "Hostel blocks",
      physicalHarm: true,
      threats: true,
      immediateDanger: true,
      repeated: true,
      description: "Fictional critical demo: group assault with severe injury and threat of retaliation."
    }),
    "2026-07-07T20:20:00.000Z"
  )
];

export const demoPatterns: PatternFlag[] = [
  {
    id: "pattern-1",
    title: "Possible repeated hostel block incidents",
    signalType: "Repeated location",
    severity: "High",
    evidence: "Multiple fiction/demo reports reference hostel blocks during evening hours.",
    createdAt: "2026-07-08T10:00:00.000Z"
  },
  {
    id: "pattern-2",
    title: "Possible escalation in transport area",
    signalType: "Escalating severity",
    severity: "Medium",
    evidence: "Threat/intimidation reports increased from verbal to coercive language.",
    createdAt: "2026-07-06T12:00:00.000Z"
  }
];

export const demoAudits: AuditEvent[] = [
  { id: "audit-1", action: "Case viewed", actor: "committee.demo@safecampus.local", target: "SC-DEMO-HIGH3", createdAt: "2026-07-08T11:00:00.000Z" },
  { id: "audit-2", action: "Status changed", actor: "committee.demo@safecampus.local", target: "SC-DEMO-CRIT4", createdAt: "2026-07-08T11:30:00.000Z" }
];

export const demoSosAlerts: SosAlert[] = [
  { id: "sos-1", category: "Immediate danger", note: "Demo SOS alert awaiting acknowledgement.", createdAt: "2026-07-08T18:05:00.000Z", status: "Active" }
];

export const demoWitnessStatements: WitnessStatement[] = [];
export const demoSafetyCheckins: SafetyCheckin[] = [];

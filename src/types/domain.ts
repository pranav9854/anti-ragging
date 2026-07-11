export type UserRole =
  | "student"
  | "witness"
  | "committee"
  | "counsellor"
  | "super_admin";

export type ReportStatus =
  | "Submitted"
  | "Under Review"
  | "Assigned"
  | "Investigation in Progress"
  | "Support Offered"
  | "Action Taken"
  | "Resolved"
  | "Closed";

export type ReportSeverity = "Low" | "Medium" | "High" | "Critical";

export type ReportCategory =
  | "Verbal abuse"
  | "Physical ragging"
  | "Psychological harassment"
  | "Forced activity"
  | "Cyber harassment"
  | "Financial coercion"
  | "Sexual harassment"
  | "Social exclusion"
  | "Threat/intimidation"
  | "Other";

export type CampusZone =
  | "Hostel blocks"
  | "Academic blocks"
  | "Cafeteria"
  | "Playground"
  | "Parking"
  | "Transport area"
  | "Other zones";

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

export interface ReportFormData {
  reportingMode: "anonymous" | "identified";
  title: string;
  description: string;
  category: ReportCategory;
  incidentDate: string;
  incidentTime: string;
  campusZone: CampusZone;
  locationDetail: string;
  accusedDetails: string;
  witnessDetails: string;
  physicalHarm: boolean;
  threats: boolean;
  repeated: boolean;
  immediateDanger: boolean;
  reporterName: string;
  reporterEmail: string;
  reporterPhone: string;
  consent: boolean;
}

export interface RiskAssessment {
  score: number;
  severity: ReportSeverity;
  signals: string[];
  priority: string;
  summary: string;
  humanReviewRequired: boolean;
}

export interface IncidentReport extends ReportFormData {
  id: string;
  publicTrackingCode: string;
  status: ReportStatus;
  risk: RiskAssessment;
  createdAt: string;
  updatedAt: string;
  assignedTo?: string;
  resolutionSummary?: string;
  internalNotes?: string[];
  evidenceFiles?: EvidenceFile[];
}

export interface EvidenceFile {
  id: string;
  reportId: string;
  fileName: string;
  mimeType: string;
  size: number;
  storagePath: string;
  createdAt: string;
}

export interface SosAlert {
  id: string;
  category: string;
  note: string;
  latitude?: number;
  longitude?: number;
  createdAt: string;
  status: "Active" | "Acknowledged" | "Closed";
}

export interface WitnessStatement {
  id: string;
  safeReference: string;
  statement: string;
  contactPreference: string;
  createdAt: string;
}

export interface SafetyCheckin {
  id: string;
  trackingCode: string;
  feelsSafe: boolean;
  threatenedAfterReporting: boolean;
  repeatedAfterReporting: boolean;
  needsSupport: boolean;
  createdAt: string;
}

export interface PatternFlag {
  id: string;
  title: string;
  signalType: string;
  severity: ReportSeverity;
  evidence: string;
  createdAt: string;
}

export interface AuditEvent {
  id: string;
  action: string;
  actor: string;
  target: string;
  createdAt: string;
}

import type { CampusZone, ReportCategory, ReportStatus, UserRole } from "../types/domain";

export const reportCategories: ReportCategory[] = [
  "Verbal abuse",
  "Physical ragging",
  "Psychological harassment",
  "Forced activity",
  "Cyber harassment",
  "Financial coercion",
  "Sexual harassment",
  "Social exclusion",
  "Threat/intimidation",
  "Other"
];

export const reportStatuses: ReportStatus[] = [
  "Submitted",
  "Under Review",
  "Assigned",
  "Investigation in Progress",
  "Support Offered",
  "Action Taken",
  "Resolved",
  "Closed"
];

export const campusZones: CampusZone[] = [
  "Hostel blocks",
  "Academic blocks",
  "Cafeteria",
  "Playground",
  "Parking",
  "Transport area",
  "Other zones"
];

export const privilegedRoles: UserRole[] = ["committee", "counsellor", "super_admin"];

export const evidenceConfig = {
  maxBytes: 10 * 1024 * 1024,
  allowedMimeTypes: ["image/png", "image/jpeg", "image/webp", "application/pdf"]
};

import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "../layouts/AppShell";
import {
  AdminUsersPage,
  AnalyticsPage,
  AuditLogPage,
  CaseDetailPage,
  CaseQueuePage,
  CommitteeDashboardPage,
  HotspotPage,
  MyReportsPage,
  PatternAlertsPage,
  ReportDetailPage,
  SettingsPage,
  StudentDashboardPage
} from "../pages/DashboardPages";
import {
  ForgotPasswordPage,
  LandingPage,
  LoginPage,
  NotFoundPage,
  RegisterPage,
  ReportSuccessPage,
  SupportPage,
  TrackReportPage
} from "../pages/PublicPages";
import { IncidentReportPage, SafetyCheckinPage, SosPage, WitnessStatementPage } from "../pages/ReportPages";
import { ProtectedRoute } from "./ProtectedRoute";

export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<LandingPage />} />
        <Route path="support" element={<SupportPage />} />
        <Route path="track" element={<TrackReportPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="report" element={<IncidentReportPage />} />
        <Route path="anonymous-report" element={<IncidentReportPage anonymousOnly />} />
        <Route path="report/anonymous" element={<IncidentReportPage anonymousOnly />} />
        <Route path="report/success" element={<ReportSuccessPage />} />
        <Route path="sos" element={<SosPage />} />
        <Route path="witness" element={<WitnessStatementPage />} />
        <Route path="safety-checkin" element={<SafetyCheckinPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<StudentDashboardPage />} />
          <Route path="my-reports" element={<MyReportsPage />} />
          <Route path="reports/:id" element={<ReportDetailPage />} />
        </Route>

        <Route element={<ProtectedRoute roles={["committee", "counsellor", "super_admin"]} />}>
          <Route path="committee" element={<CommitteeDashboardPage />} />
          <Route path="cases" element={<CaseQueuePage />} />
          <Route path="committee/cases" element={<CaseQueuePage />} />
          <Route path="cases/:id" element={<CaseDetailPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="hotspots" element={<HotspotPage />} />
          <Route path="patterns" element={<PatternAlertsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        <Route element={<ProtectedRoute roles={["super_admin"]} />}>
          <Route path="admin/users" element={<AdminUsersPage />} />
          <Route path="audit-log" element={<AuditLogPage />} />
        </Route>

        <Route path="admin" element={<Navigate to="/admin/users" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

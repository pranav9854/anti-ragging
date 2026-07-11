import { MapPinned, Settings as SettingsIcon, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Badge, Card, EmptyState, LinkButton, SectionHeader, SeverityBadge, StatCard } from "../components/ui";
import { useAuth } from "../contexts/AuthContext";
import { campusZones, reportStatuses } from "../lib/constants";
import { demoAudits, demoPatterns } from "../services/mockData";
import { getReport, listReports } from "../services/reports";
import type { IncidentReport, ReportStatus } from "../types/domain";

function useReports() {
  const [reports, setReports] = useState<IncidentReport[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    void listReports().then((items) => {
      setReports(items);
      setLoading(false);
    });
  }, []);
  return { reports, loading };
}

export function StudentDashboardPage() {
  const { profile } = useAuth();
  const { reports, loading } = useReports();
  const critical = reports.filter((report) => report.risk.severity === "Critical").length;
  return (
    <main className="page-shell">
      <SectionHeader title={`Welcome${profile ? `, ${profile.fullName}` : ""}`} eyebrow="Student dashboard">
        <LinkButton to="/report">New report</LinkButton>
      </SectionHeader>
      {loading ? <p className="text-sm text-slate-600">Loading reports...</p> : null}
      <div className="grid gap-5 md:grid-cols-4">
        <StatCard label="Visible demo reports" value={reports.length} />
        <StatCard label="Critical alerts" value={critical} detail="For staff review" />
        <StatCard label="Support options" value="6" detail="Resources configured" />
        <StatCard label="Tracking privacy" value="Safe" detail="No UUID exposure" />
      </div>
      <Card className="mt-6">
        <h2 className="text-lg font-bold text-slate-950">Recent public status</h2>
        <ReportTable reports={reports.slice(0, 5)} publicView />
      </Card>
    </main>
  );
}

export function MyReportsPage() {
  const { reports, loading } = useReports();
  return (
    <main className="page-shell">
      <SectionHeader title="My Reports" eyebrow="Student view" />
      {loading ? <p>Loading...</p> : reports.length ? <ReportTable reports={reports} publicView /> : <EmptyState title="No reports yet" body="Submitted reports will appear here when authenticated ownership is available." />}
    </main>
  );
}

export function ReportDetailPage() {
  const { id = "" } = useParams();
  const [report, setReport] = useState<IncidentReport>();
  useEffect(() => {
    void getReport(id).then(setReport);
  }, [id]);
  if (!report) return <main className="page-shell"><EmptyState title="Report not found" body="The requested report could not be loaded." /></main>;
  return (
    <main className="page-shell">
      <SectionHeader title={report.title} eyebrow="Report detail" />
      <ReportDetail report={report} publicView />
    </main>
  );
}

export function CommitteeDashboardPage() {
  const { reports } = useReports();
  const total = reports.length;
  const highRisk = reports.filter((report) => ["High", "Critical"].includes(report.risk.severity)).length;
  const pending = reports.filter((report) => ["Submitted", "Under Review", "Assigned"].includes(report.status)).length;
  const average = total ? Math.round(reports.reduce((sum, report) => sum + report.risk.score, 0) / total) : 0;
  return (
    <main className="page-shell">
      <SectionHeader title="Committee Dashboard" eyebrow="Authorized case management" />
      <div className="grid gap-5 md:grid-cols-4">
        <StatCard label="Total reports" value={total} />
        <StatCard label="High or critical" value={highRisk} />
        <StatCard label="Pending review" value={pending} />
        <StatCard label="Average risk" value={`${average}/100`} />
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_0.9fr]">
        <Card>
          <h2 className="text-lg font-bold text-slate-950">Priority queue</h2>
          <ReportTable reports={[...reports].sort((a, b) => b.risk.score - a.risk.score).slice(0, 6)} />
        </Card>
        <Card>
          <h2 className="text-lg font-bold text-slate-950">Operational reminders</h2>
          <div className="mt-4 space-y-3">
            {[
              ["Decision support only", "Risk triage does not determine guilt."],
              ["Private evidence", "Use signed, temporary access through authorized flows."],
              ["Audit trail", "Sensitive staff actions are designed to be logged."]
            ].map(([title, body]) => (
              <div key={title} className="rounded-md bg-slate-50 p-3 text-sm">
                <p className="font-bold text-slate-900">{title}</p>
                <p className="text-slate-600">{body}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </main>
  );
}

export function CaseQueuePage() {
  const { reports } = useReports();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ReportStatus | "All">("All");
  const filtered = reports.filter((report) => {
    const matchesQuery = `${report.title} ${report.category} ${report.campusZone}`.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = status === "All" || report.status === status;
    return matchesQuery && matchesStatus;
  });
  return (
    <main className="page-shell">
      <SectionHeader title="Case Queue" eyebrow="Search, filter, sort" />
      <Card>
        <div className="mb-5 grid gap-3 sm:grid-cols-2">
          <input className="field" placeholder="Search title, category, zone" value={query} onChange={(event) => setQuery(event.target.value)} />
          <select className="field" value={status} onChange={(event) => setStatus(event.target.value as ReportStatus | "All")}>
            <option>All</option>
            {reportStatuses.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <ReportTable reports={filtered} />
      </Card>
    </main>
  );
}

export function CaseDetailPage() {
  const { id = "" } = useParams();
  const [report, setReport] = useState<IncidentReport>();
  useEffect(() => {
    void getReport(id).then(setReport);
  }, [id]);
  if (!report) return <main className="page-shell"><EmptyState title="Case not found" body="The requested case could not be loaded." /></main>;
  return (
    <main className="page-shell">
      <SectionHeader title={report.title} eyebrow="Committee case detail" />
      <div className="grid gap-5 lg:grid-cols-[1fr_0.42fr]">
        <ReportDetail report={report} />
        <div className="space-y-5">
          <Card>
            <h2 className="font-bold text-slate-950">Assignment workflow</h2>
            <select className="field mt-3" defaultValue={report.assignedTo ?? ""}>
              <option value="">Unassigned</option>
              <option>Committee Desk A</option>
              <option>Counsellor Desk</option>
              <option>Hostel Safety Officer</option>
            </select>
            <select className="field mt-3" defaultValue={report.status}>
              {reportStatuses.map((item) => <option key={item}>{item}</option>)}
            </select>
          </Card>
          <Card>
            <h2 className="font-bold text-slate-950">Internal notes</h2>
            <textarea className="field mt-3 min-h-28" placeholder="Restricted note for authorized staff only." />
          </Card>
        </div>
      </div>
    </main>
  );
}

export function AnalyticsPage() {
  const { reports } = useReports();
  const byCategory = aggregate(reports, "category");
  const byStatus = aggregate(reports, "status");
  return (
    <main className="page-shell">
      <SectionHeader title="Analytics" eyebrow="Aggregated intelligence" />
      <div className="grid gap-5 lg:grid-cols-2">
        <ChartCard title="Reports by category" data={byCategory} />
        <ChartCard title="Reports by status" data={byStatus} />
      </div>
    </main>
  );
}

export function HotspotPage() {
  const { reports } = useReports();
  const zones = campusZones.map((zone) => {
    const zoneReports = reports.filter((report) => report.campusZone === zone);
    return {
      zone,
      count: zoneReports.length,
      risk: zoneReports.reduce((sum, report) => sum + report.risk.score, 0)
    };
  });
  const maxRisk = Math.max(1, ...zones.map((zone) => zone.risk));
  return (
    <main className="page-shell">
      <SectionHeader title="Hotspot Intelligence" eyebrow="Privacy-conscious zone view" />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {zones.map((zone) => (
          <Card key={zone.zone}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-bold text-slate-950">{zone.zone}</h2>
              <MapPinned className="text-campus-700" aria-hidden="true" />
            </div>
            <div className="mt-5 h-3 rounded-full bg-slate-100">
              <div className="h-3 rounded-full bg-campus-700" style={{ width: `${Math.max(8, (zone.risk / maxRisk) * 100)}%` }} />
            </div>
            <p className="mt-3 text-sm text-slate-600">{zone.count} incident(s), severity-weighted score {zone.risk}</p>
            <p className="mt-2 text-xs text-slate-500">Aggregated zone data only. Exact personal locations are not displayed publicly.</p>
          </Card>
        ))}
      </div>
    </main>
  );
}

export function PatternAlertsPage() {
  return (
    <main className="page-shell">
      <SectionHeader title="Pattern Alerts" eyebrow="Possible patterns requiring human review" />
      <div className="grid gap-5 md:grid-cols-2">
        {demoPatterns.map((flag) => (
          <Card key={flag.id}>
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={flag.severity} />
              <Badge tone="blue">{flag.signalType}</Badge>
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-950">{flag.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{flag.evidence}</p>
            <p className="mt-3 text-xs font-semibold uppercase text-slate-500">Possible pattern requiring human review</p>
          </Card>
        ))}
      </div>
    </main>
  );
}

export function AdminUsersPage() {
  const users = [
    ["Student Reporter", "student.demo@safecampus.local", "student"],
    ["Committee Member", "committee.demo@safecampus.local", "committee"],
    ["Counsellor", "counsellor.demo@safecampus.local", "counsellor"],
    ["Super Admin", "admin.demo@safecampus.local", "super_admin"]
  ];
  return (
    <main className="page-shell">
      <SectionHeader title="Admin User Management" eyebrow="Restricted role operations" />
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead><tr className="border-b text-slate-500"><th className="py-3">Name</th><th>Email</th><th>Role</th><th>Control</th></tr></thead>
            <tbody>
              {users.map(([name, email, role]) => (
                <tr key={email} className="border-b last:border-none">
                  <td className="py-3 font-semibold">{name}</td>
                  <td>{email}</td>
                  <td><Badge tone={role === "super_admin" ? "red" : "blue"}>{role}</Badge></td>
                  <td className="text-xs text-slate-500">Role changes require RLS-protected admin action</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </main>
  );
}

export function AuditLogPage() {
  return (
    <main className="page-shell">
      <SectionHeader title="Audit Log" eyebrow="Restricted accountability" />
      <Card>
        <div className="space-y-3">
          {demoAudits.map((event) => (
            <div key={event.id} className="rounded-md bg-slate-50 p-3 text-sm">
              <p className="font-bold text-slate-950">{event.action}</p>
              <p className="text-slate-600">{event.actor} on {event.target}</p>
              <p className="text-xs text-slate-500">{new Date(event.createdAt).toLocaleString()}</p>
            </div>
          ))}
        </div>
      </Card>
    </main>
  );
}

export function SettingsPage() {
  return (
    <main className="page-shell">
      <SectionHeader title="Settings" eyebrow="Institution configuration" />
      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <SettingsIcon className="text-campus-700" aria-hidden="true" />
          <h2 className="mt-3 font-bold text-slate-950">Contact placeholders</h2>
          <p className="mt-2 text-sm text-slate-600">Configure verified anti-ragging committee, counselling, hostel, and emergency contacts after deployment.</p>
        </Card>
        <Card>
          <ShieldCheck className="text-campus-700" aria-hidden="true" />
          <h2 className="mt-3 font-bold text-slate-950">Security posture</h2>
          <p className="mt-2 text-sm text-slate-600">RLS, private evidence bucket, signed URL architecture, and protected admin role updates are documented in migrations.</p>
        </Card>
      </div>
    </main>
  );
}

function ReportTable({ reports, publicView = false }: { reports: IncidentReport[]; publicView?: boolean }) {
  if (!reports.length) return <EmptyState title="No matching reports" body="Try a different filter or submit a new report." />;
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead>
          <tr className="border-b text-slate-500">
            <th className="py-3">Case</th><th>Status</th><th>Severity</th><th>Zone</th><th>Created</th><th></th>
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr key={report.id} className="border-b last:border-none">
              <td className="py-3"><p className="font-semibold text-slate-950">{report.title}</p><p className="text-xs text-slate-500">{publicView ? report.publicTrackingCode : report.category}</p></td>
              <td>{report.status}</td>
              <td><SeverityBadge severity={report.risk.severity} /></td>
              <td>{report.campusZone}</td>
              <td>{new Date(report.createdAt).toLocaleDateString()}</td>
              <td><Link className="font-semibold text-campus-700" to={publicView ? `/reports/${report.id}` : `/cases/${report.id}`}>Open</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ReportDetail({ report, publicView = false }: { report: IncidentReport; publicView?: boolean }) {
  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3">
        <SeverityBadge severity={report.risk.severity} />
        <Badge tone={report.status === "Resolved" ? "green" : "blue"}>{report.status}</Badge>
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-700">{report.description}</p>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        <Detail label="Tracking" value={report.publicTrackingCode} />
        <Detail label="Category" value={report.category} />
        <Detail label="Campus zone" value={report.campusZone} />
        <Detail label="Risk score" value={`${report.risk.score}/100`} />
        <Detail label="Priority" value={report.risk.priority} />
        <Detail label="Submitted" value={new Date(report.createdAt).toLocaleString()} />
      </dl>
      {!publicView ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Card className="bg-slate-50 shadow-none">
            <h3 className="font-bold">Secure evidence</h3>
            <p className="mt-2 text-sm text-slate-600">Evidence is accessed through private bucket paths and temporary signed URL architecture.</p>
          </Card>
          <Card className="bg-slate-50 shadow-none">
            <h3 className="font-bold">Timeline</h3>
            <p className="mt-2 text-sm text-slate-600">Submitted, risk assessed, staff review pending.</p>
          </Card>
        </div>
      ) : null}
    </Card>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div><dt className="helper">{label}</dt><dd className="font-semibold text-slate-900">{value}</dd></div>;
}

function aggregate<T extends "category" | "status">(reports: IncidentReport[], key: T) {
  const map = new Map<string, number>();
  reports.forEach((report) => map.set(report[key], (map.get(report[key]) ?? 0) + 1));
  return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
}

function ChartCard({ title, data }: { title: string; data: Array<{ name: string; value: number }> }) {
  return (
    <Card>
      <h2 className="text-lg font-bold text-slate-950">{title}</h2>
      <div className="mt-4 h-72">
        <ResponsiveContainer width="100%" height="100%">
          {title.includes("status") ? (
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#2364aa" />
            </BarChart>
          ) : (
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" outerRadius={90}>
                {data.map((entry, index) => <Cell key={entry.name} fill={["#2364aa", "#067647", "#b54708", "#b42318", "#64748b"][index % 5]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

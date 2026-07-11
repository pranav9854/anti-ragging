import { ArrowRight, CheckCircle2, EyeOff, FileText, Lock, Search, ShieldCheck } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Card, LinkButton, SectionHeader, SeverityBadge } from "../components/ui";
import { useAuth } from "../contexts/AuthContext";
import { isSupabaseConfigured } from "../lib/supabaseClient";
import { trackReport } from "../services/reports";
import type { IncidentReport } from "../types/domain";

export function LandingPage() {
  const features = [
    "Anonymous and identified reporting",
    "Explainable risk triage for human reviewers",
    "Private evidence storage architecture",
    "Hotspot and pattern intelligence",
    "Witness support and safety check-ins",
    "Audit-ready committee workflow"
  ];

  return (
    <main>
      <section className="bg-campus-900 text-white">
        <div className="page-shell grid min-h-[620px] items-center gap-10 py-12 lg:grid-cols-[1.08fr_0.92fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-campus-100">Smart anti-ragging and student safety</p>
            <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight sm:text-6xl">Your Voice. Your Safety. Your Campus.</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-200">
              SafeCampus AI helps students report ragging safely, track progress, request support, and gives authorized
              committees a privacy-conscious command center for response and accountability.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton to="/report">Report incident <ArrowRight size={16} /></LinkButton>
              <LinkButton to="/sos" variant="danger">Emergency SOS</LinkButton>
              <LinkButton to="/track" variant="secondary">Track my report</LinkButton>
            </div>
            <p className="mt-5 text-sm text-slate-300">
              Anonymous reporting reduces identity collection, but no digital system can promise perfect anonymity.
            </p>
          </div>
          <div className="rounded-lg border border-white/15 bg-white/8 p-5 shadow-2xl">
            <div className="grid grid-cols-2 gap-3">
              {["Hostel", "Academic", "Cafeteria", "Transport", "Parking", "Playground"].map((zone, index) => (
                <div key={zone} className={`rounded-md border border-white/10 p-4 ${index === 0 ? "bg-red-500/25" : index < 3 ? "bg-amber-400/20" : "bg-white/10"}`}>
                  <p className="text-sm font-semibold">{zone}</p>
                  <p className="mt-6 text-xs text-slate-200">Aggregated zone risk</p>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-md bg-white p-4 text-slate-900">
              <p className="text-sm font-bold">Human review required</p>
              <p className="mt-1 text-sm text-slate-600">AI-assisted triage is decision support, not proof of guilt.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="page-shell grid gap-5 md:grid-cols-3">
        {[
          ["Report safely", "Share details, evidence, location, and risk indicators through a guided workflow."],
          ["Track privately", "Use a secure tracking code that never exposes internal database identifiers."],
          ["Respond responsibly", "Committee users get workflow, analytics, case timelines, and protected notes."]
        ].map(([title, body]) => (
          <Card key={title}>
            <ShieldCheck className="text-campus-700" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-slate-950">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
          </Card>
        ))}
      </section>
      <section className="page-shell">
        <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <Card>
            <h2 className="text-xl font-bold text-slate-950">How SafeCampus AI works</h2>
            <ol className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
              <li>1. Student submits anonymous or identified report.</li>
              <li>2. Deterministic triage flags urgency for human reviewers.</li>
              <li>3. Authorized staff manage status, notes, evidence, and support actions.</li>
              <li>4. Anonymous users see only safe public status through their tracking code.</li>
            </ol>
          </Card>
          <Card>
            <h2 className="text-xl font-bold text-slate-950">Trust and privacy controls</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {features.map((feature) => (
                <div key={feature} className="flex gap-3 rounded-md bg-slate-50 p-3 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 shrink-0 text-safety-green" size={18} aria-hidden="true" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>
      <section className="page-shell pb-12">
        <Card>
          <h2 className="text-xl font-bold text-slate-950">Important limitations</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <p className="text-sm leading-6 text-slate-600">SOS records an alert in the platform. It does not contact police, ambulance, or security unless a real integration is configured.</p>
            <p className="text-sm leading-6 text-slate-600">AI triage explains risk signals for prioritization. It is not proof, blame, or disciplinary judgment.</p>
            <p className="text-sm leading-6 text-slate-600">Institution contacts are configurable placeholders until verified by an administrator.</p>
          </div>
        </Card>
      </section>
    </main>
  );
}

export function SupportPage() {
  const resources = [
    ["Emergency guidance", "Move to a public safe place, contact trusted people, and use verified campus emergency contacts."],
    ["Counselling support", "Configure institution counselling office hours, email, and escalation contacts here."],
    ["What counts as ragging", "Harassment, humiliation, coercion, forced activity, threats, social exclusion, and physical harm can all matter."],
    ["Evidence preservation", "Keep screenshots, timestamps, documents, and witness details without editing originals."],
    ["Bystander guidance", "Do not escalate confrontation. Record safe observations and support the affected student."],
    ["Safety planning", "Plan safe routes, trusted contacts, and follow-up check-ins after reporting."]
  ];
  return (
    <main className="page-shell">
      <SectionHeader title="Support and Resources" eyebrow="Configurable guidance" />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {resources.map(([title, body]) => (
          <Card key={title}>
            <h2 className="text-lg font-bold text-slate-950">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
          </Card>
        ))}
      </div>
      <Card className="mt-6 border-amber-200 bg-amber-50">
        <p className="text-sm font-semibold text-safety-amber">Administrator setup required</p>
        <p className="mt-1 text-sm text-slate-700">Replace placeholder contacts with verified campus anti-ragging committee, security, counselling, and hostel office details.</p>
      </Card>
    </main>
  );
}

export function TrackReportPage() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<Pick<IncidentReport, "publicTrackingCode" | "status" | "risk" | "createdAt" | "updatedAt"> | null>();
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const tracked = await trackReport(code);
    setResult(tracked);
    if (!tracked) setError("No report was found for that tracking code. Check the code and try again.");
  }

  return (
    <main className="page-shell">
      <SectionHeader title="Track Report" eyebrow="Safe public status lookup" />
      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <form className="space-y-4" onSubmit={onSubmit}>
            <label className="block">
              <span className="label">Tracking code</span>
              <input className="field mt-1" value={code} onChange={(event) => setCode(event.target.value)} placeholder="SC-XXXX-XXXXX-XXXXX" required />
            </label>
            <Button type="submit"><Search size={16} /> Look up status</Button>
            <p className="helper">Public tracking returns status and triage level only. It does not expose evidence, private identities, accused details, internal notes, or staff assignments.</p>
          </form>
        </Card>
        <Card>
          {error ? <p className="text-sm font-semibold text-safety-red">{error}</p> : null}
          {result ? (
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold text-slate-950">{result.publicTrackingCode}</h2>
                <SeverityBadge severity={result.risk.severity} />
              </div>
              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <div><dt className="helper">Status</dt><dd className="font-semibold">{result.status}</dd></div>
                <div><dt className="helper">Risk score</dt><dd className="font-semibold">{result.risk.score}/100</dd></div>
                <div><dt className="helper">Submitted</dt><dd className="font-semibold">{new Date(result.createdAt).toLocaleString()}</dd></div>
                <div><dt className="helper">Last updated</dt><dd className="font-semibold">{new Date(result.updatedAt).toLocaleString()}</dd></div>
              </dl>
              <p className="mt-4 text-sm leading-6 text-slate-600">{result.risk.summary}</p>
            </div>
          ) : (
            <div className="text-sm leading-6 text-slate-600">
              <Lock className="mb-3 text-campus-700" aria-hidden="true" />
              Enter a valid code to see limited public-facing progress information.
            </div>
          )}
        </Card>
      </div>
    </main>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      await login(email, password);
      navigate(email.includes("committee") || email.includes("admin") ? "/committee" : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    }
  }

  return (
    <AuthCard title="Login" subtitle="Use your campus account. Demo mode accepts any email/password when Supabase env vars are not configured.">
      <form className="space-y-4" onSubmit={onSubmit}>
        {!isSupabaseConfigured ? <p className="rounded-md bg-campus-50 p-3 text-sm text-campus-700">Demo mode active. Use committee@example.com or admin@example.com to preview staff pages.</p> : null}
        {error ? <p className="text-sm text-safety-red">{error}</p> : null}
        <label className="block"><span className="label">Email</span><input className="field mt-1" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label className="block"><span className="label">Password</span><input className="field mt-1" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
        <Button type="submit" className="w-full">Login</Button>
        <Link className="block text-center text-sm font-semibold text-campus-700" to="/forgot-password">Forgot password?</Link>
      </form>
    </AuthCard>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await register(form.email, form.password, form.fullName);
    setMessage("Account created as student/reporter. Privileged roles are assigned only by authorized administrators.");
    setTimeout(() => navigate("/dashboard"), 700);
  }

  return (
    <AuthCard title="Register" subtitle="Students can create reporter accounts. Staff roles cannot be selected during signup.">
      <form className="space-y-4" onSubmit={onSubmit}>
        {message ? <p className="rounded-md bg-green-50 p-3 text-sm text-safety-green">{message}</p> : null}
        <label className="block"><span className="label">Full name</span><input className="field mt-1" value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} required /></label>
        <label className="block"><span className="label">Email</span><input className="field mt-1" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>
        <label className="block"><span className="label">Password</span><input className="field mt-1" type="password" minLength={8} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required /></label>
        <Button type="submit" className="w-full">Create student account</Button>
      </form>
    </AuthCard>
  );
}

export function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  return (
    <AuthCard title="Forgot Password" subtitle="Receive a secure reset link when Supabase Auth is configured.">
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void forgotPassword(email).then(() => setMessage("If the email exists, a reset instruction will be sent."));
        }}
      >
        {message ? <p className="rounded-md bg-green-50 p-3 text-sm text-safety-green">{message}</p> : null}
        <label className="block"><span className="label">Email</span><input className="field mt-1" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <Button type="submit" className="w-full">Send reset link</Button>
      </form>
    </AuthCard>
  );
}

function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <main className="page-shell grid min-h-[calc(100vh-76px)] place-items-center">
      <Card className="w-full max-w-md">
        <ShieldCheck className="text-campus-700" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-bold text-slate-950">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </Card>
    </main>
  );
}

export function NotFoundPage() {
  return (
    <main className="page-shell grid min-h-[calc(100vh-76px)] place-items-center text-center">
      <div>
        <EyeOff className="mx-auto text-campus-700" size={40} aria-hidden="true" />
        <h1 className="mt-4 text-3xl font-bold text-slate-950">Page not found</h1>
        <p className="mt-2 text-slate-600">The route you opened is not part of the SafeCampus AI workspace.</p>
        <LinkButton to="/" className="mt-6">Return home</LinkButton>
      </div>
    </main>
  );
}

export function ReportSuccessPage() {
  const code = sessionStorage.getItem("safecampus.lastTrackingCode");
  return (
    <main className="page-shell">
      <Card className="mx-auto max-w-2xl">
        <FileText className="text-safety-green" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-bold text-slate-950">Report submitted</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">Keep this tracking code private. It is the only way anonymous reporters can check safe public status.</p>
        <div className="mt-5 rounded-lg bg-slate-950 p-5 text-center text-2xl font-black tracking-wide text-white">{code ?? "Tracking code unavailable"}</div>
        <div className="mt-6 flex flex-wrap gap-3">
          <LinkButton to="/track" variant="secondary">Track report</LinkButton>
          <LinkButton to="/safety-checkin">Safety check-in</LinkButton>
        </div>
      </Card>
    </main>
  );
}

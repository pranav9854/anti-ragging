import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, ShieldAlert } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Card, LinkButton, SectionHeader, SeverityBadge } from "../components/ui";
import { campusZones, reportCategories } from "../lib/constants";
import { createSafetyCheckin, createSosAlert, createWitnessStatement, submitReport } from "../services/reports";
import { assessRisk } from "../services/triage";
import type { ReportFormData } from "../types/domain";
import { validateEvidenceFile } from "../utils/security";

const initialForm: ReportFormData = {
  reportingMode: "anonymous",
  title: "",
  description: "",
  category: "Verbal abuse",
  incidentDate: "",
  incidentTime: "",
  campusZone: "Hostel blocks",
  locationDetail: "",
  accusedDetails: "",
  witnessDetails: "",
  physicalHarm: false,
  threats: false,
  repeated: false,
  immediateDanger: false,
  reporterName: "",
  reporterEmail: "",
  reporterPhone: "",
  consent: false
};

export function IncidentReportPage({ anonymousOnly = false }: { anonymousOnly?: boolean }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<ReportFormData>({ ...initialForm, reportingMode: anonymousOnly ? "anonymous" : "anonymous" });
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const risk = useMemo(() => assessRisk(form), [form]);

  function update<K extends keyof ReportFormData>(key: K, value: ReportFormData[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function onFileChange(fileList: FileList | null) {
    const next = Array.from(fileList ?? []);
    const invalid = next.map(validateEvidenceFile).find(Boolean);
    setError(invalid ?? "");
    if (!invalid) setFiles(next);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!form.consent) {
      setError("Please confirm the declaration before submitting.");
      return;
    }
    setSubmitting(true);
    try {
      const report = await submitReport(form, files);
      sessionStorage.setItem("safecampus.lastTrackingCode", report.publicTrackingCode);
      navigate("/report/success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Report submission failed.");
    } finally {
      setSubmitting(false);
    }
  }

  const stepTitles = ["Privacy", "Incident", "Risk", "Evidence", "Review"];

  return (
    <main className="page-shell">
      <SectionHeader title={anonymousOnly ? "Anonymous Report" : "Report Incident"} eyebrow="Guided safety report">
        <QuickExit />
      </SectionHeader>
      <form className="grid gap-6 lg:grid-cols-[0.72fr_0.28fr]" onSubmit={onSubmit}>
        <Card>
          <div className="mb-5 flex flex-wrap gap-2">
            {stepTitles.map((title, index) => (
              <span key={title} className={`rounded-full px-3 py-1 text-xs font-bold ${index === step ? "bg-campus-700 text-white" : "bg-slate-100 text-slate-600"}`}>
                {index + 1}. {title}
              </span>
            ))}
          </div>

          {step === 0 ? (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-950">Choose privacy mode</h2>
              <p className="text-sm leading-6 text-slate-600">Anonymous reporting avoids collecting identity fields, but network, device, or contextual clues can still affect anonymity.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <ChoiceCard title="Anonymous" active={form.reportingMode === "anonymous"} onClick={() => update("reportingMode", "anonymous")} />
                <ChoiceCard title="Identified" active={form.reportingMode === "identified"} disabled={anonymousOnly} onClick={() => update("reportingMode", "identified")} />
              </div>
              {form.reportingMode === "identified" ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  <label><span className="label">Name</span><input className="field mt-1" value={form.reporterName} onChange={(event) => update("reporterName", event.target.value)} /></label>
                  <label><span className="label">Email</span><input className="field mt-1" type="email" value={form.reporterEmail} onChange={(event) => update("reporterEmail", event.target.value)} /></label>
                  <label><span className="label">Phone</span><input className="field mt-1" value={form.reporterPhone} onChange={(event) => update("reporterPhone", event.target.value)} /></label>
                </div>
              ) : null}
            </div>
          ) : null}

          {step === 1 ? (
            <div className="grid gap-4">
              <label><span className="label">Incident title</span><input className="field mt-1" value={form.title} onChange={(event) => update("title", event.target.value)} required /></label>
              <label><span className="label">Detailed description</span><textarea className="field mt-1 min-h-36" value={form.description} onChange={(event) => update("description", event.target.value)} required /></label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label><span className="label">Category</span><select className="field mt-1" value={form.category} onChange={(event) => update("category", event.target.value as ReportFormData["category"])}>{reportCategories.map((item) => <option key={item}>{item}</option>)}</select></label>
                <label><span className="label">Campus zone</span><select className="field mt-1" value={form.campusZone} onChange={(event) => update("campusZone", event.target.value as ReportFormData["campusZone"])}>{campusZones.map((item) => <option key={item}>{item}</option>)}</select></label>
                <label><span className="label">Date</span><input className="field mt-1" type="date" value={form.incidentDate} onChange={(event) => update("incidentDate", event.target.value)} required /></label>
                <label><span className="label">Approximate time</span><input className="field mt-1" type="time" value={form.incidentTime} onChange={(event) => update("incidentTime", event.target.value)} /></label>
              </div>
              <label><span className="label">Hostel, department, block, or nearby landmark</span><input className="field mt-1" value={form.locationDetail} onChange={(event) => update("locationDetail", event.target.value)} /></label>
              <label><span className="label">Accused details if known</span><textarea className="field mt-1" value={form.accusedDetails} onChange={(event) => update("accusedDetails", event.target.value)} /></label>
              <label><span className="label">Witness information if known</span><textarea className="field mt-1" value={form.witnessDetails} onChange={(event) => update("witnessDetails", event.target.value)} /></label>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-950">Risk indicators</h2>
              {[
                ["physicalHarm", "Physical harm or injury occurred"],
                ["threats", "Threats or intimidation occurred"],
                ["repeated", "This happened more than once"],
                ["immediateDanger", "The student may be in immediate danger"]
              ].map(([key, label]) => (
                <label key={key} className="flex items-start gap-3 rounded-md border border-slate-200 p-3">
                  <input className="mt-1" type="checkbox" checked={Boolean(form[key as keyof ReportFormData])} onChange={(event) => update(key as keyof ReportFormData, event.target.checked as never)} />
                  <span className="text-sm font-semibold text-slate-700">{label}</span>
                </label>
              ))}
              <Card className="bg-slate-50">
                <div className="flex items-center gap-3"><SeverityBadge severity={risk.severity} /><strong>{risk.score}/100</strong></div>
                <p className="mt-2 text-sm text-slate-600">{risk.summary}</p>
              </Card>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-950">Evidence upload</h2>
              <input className="field" type="file" multiple accept=".png,.jpg,.jpeg,.webp,.pdf" onChange={(event) => onFileChange(event.target.files)} />
              <p className="helper">Accepted: PNG, JPEG, WEBP, PDF. Maximum 10 MB per file. Evidence is designed for a private Supabase bucket.</p>
              {files.length ? <p className="text-sm font-semibold text-slate-700">{files.length} file(s) selected.</p> : null}
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-950">Review and declaration</h2>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div><dt className="helper">Title</dt><dd className="font-semibold">{form.title || "Not provided"}</dd></div>
                <div><dt className="helper">Category</dt><dd className="font-semibold">{form.category}</dd></div>
                <div><dt className="helper">Zone</dt><dd className="font-semibold">{form.campusZone}</dd></div>
                <div><dt className="helper">Severity</dt><dd><SeverityBadge severity={risk.severity} /></dd></div>
              </dl>
              <label className="flex items-start gap-3 rounded-md bg-slate-50 p-3">
                <input className="mt-1" type="checkbox" checked={form.consent} onChange={(event) => update("consent", event.target.checked)} />
                <span className="text-sm text-slate-700">I confirm this report is submitted in good faith and understand it will be reviewed by authorized human staff.</span>
              </label>
            </div>
          ) : null}

          {error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm font-semibold text-safety-red">{error}</p> : null}
          <div className="mt-6 flex flex-wrap justify-between gap-3">
            <Button type="button" variant="secondary" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))}><ArrowLeft size={16} /> Back</Button>
            {step < 4 ? (
              <Button type="button" onClick={() => setStep((value) => Math.min(4, value + 1))}>Next <ArrowRight size={16} /></Button>
            ) : (
              <Button type="submit" disabled={submitting}>{submitting ? "Submitting..." : "Submit report"}</Button>
            )}
          </div>
        </Card>
        <Card className="h-fit">
          <h2 className="font-bold text-slate-950">Decision-support triage</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{risk.priority}</p>
          <div className="mt-4 flex items-center gap-3"><SeverityBadge severity={risk.severity} /><span className="font-bold">{risk.score}/100</span></div>
          <ul className="mt-4 space-y-2 text-sm text-slate-600">
            {risk.signals.length ? risk.signals.map((signal) => <li key={signal}>- {signal}</li>) : <li>No elevated risk signals yet.</li>}
          </ul>
        </Card>
      </form>
    </main>
  );
}

function ChoiceCard({ title, active, disabled, onClick }: { title: string; active: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`rounded-lg border p-4 text-left transition disabled:opacity-50 ${active ? "border-campus-700 bg-campus-50" : "border-slate-200 bg-white hover:bg-slate-50"}`}
    >
      <span className="font-bold text-slate-950">{title}</span>
      <span className="mt-1 block text-sm text-slate-600">{title === "Anonymous" ? "No identity fields required." : "Attach reporter details for staff follow-up."}</span>
    </button>
  );
}

function QuickExit() {
  return <LinkButton to="/support" variant="secondary">Quick Exit</LinkButton>;
}

export function SosPage() {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [category, setCategory] = useState("Immediate danger");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");

  function startHold() {
    setHolding(true);
    setProgress(0);
    let value = 0;
    const timer = window.setInterval(() => {
      value += 20;
      setProgress(value);
      if (value >= 100) {
        window.clearInterval(timer);
        setHolding(false);
        void createAlert();
      }
    }, 500);
    window.setTimeout(() => window.clearInterval(timer), 2800);
  }

  async function createAlert() {
    const alert = { category, note };
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => void createSosAlert({ ...alert, latitude: position.coords.latitude, longitude: position.coords.longitude }).then(() => setMessage("SOS alert recorded. Move to safety and contact verified local emergency contacts.")),
        () => void createSosAlert(alert).then(() => setMessage("SOS alert recorded without location. Move to safety and contact verified local emergency contacts.")),
        { timeout: 2500 }
      );
    } else {
      await createSosAlert(alert);
      setMessage("SOS alert recorded. Move to safety and contact verified local emergency contacts.");
    }
  }

  return (
    <main className="page-shell">
      <SectionHeader title="Emergency SOS" eyebrow="Hold to confirm"><QuickExit /></SectionHeader>
      <div className="grid gap-6 lg:grid-cols-[0.8fr_0.2fr]">
        <Card>
          <AlertTriangle className="text-safety-red" size={36} aria-hidden="true" />
          <h2 className="mt-4 text-2xl font-bold text-slate-950">Press and hold to record an urgent alert</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">This records an alert for authorized platform users. It does not automatically contact police, ambulance, college security, or government authorities.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <label><span className="label">Emergency category</span><select className="field mt-1" value={category} onChange={(event) => setCategory(event.target.value)}><option>Immediate danger</option><option>Medical concern</option><option>Threat received</option><option>Need support escort</option></select></label>
            <label><span className="label">Optional note</span><input className="field mt-1" value={note} onChange={(event) => setNote(event.target.value)} /></label>
          </div>
          <button type="button" onMouseDown={startHold} onTouchStart={startHold} className="mt-8 grid h-44 w-44 place-items-center rounded-full bg-safety-red text-xl font-black text-white shadow-soft">
            {holding ? `${progress}%` : "HOLD SOS"}
          </button>
          {message ? <p className="mt-5 rounded-md bg-green-50 p-3 text-sm font-semibold text-safety-green">{message}</p> : null}
        </Card>
        <Card className="h-fit border-red-200 bg-red-50">
          <ShieldAlert className="text-safety-red" aria-hidden="true" />
          <h2 className="mt-3 font-bold text-slate-950">Immediate guidance</h2>
          <p className="mt-2 text-sm leading-6 text-slate-700">Move to a visible public place, contact trusted people, and call verified emergency numbers configured by your institution.</p>
        </Card>
      </div>
    </main>
  );
}

export function WitnessStatementPage() {
  const [safeReference, setSafeReference] = useState("");
  const [statement, setStatement] = useState("");
  const [contactPreference, setContactPreference] = useState("No direct contact");
  const [done, setDone] = useState(false);
  return (
    <main className="page-shell">
      <SectionHeader title="Witness Statement" eyebrow="Protected support flow"><QuickExit /></SectionHeader>
      <Card className="max-w-2xl">
        {done ? <p className="rounded-md bg-green-50 p-3 text-sm text-safety-green">Witness statement saved in local/demo mode. In Supabase mode it is restricted by RLS.</p> : null}
        <form
          className="mt-4 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            createWitnessStatement({ safeReference, statement, contactPreference });
            setDone(true);
          }}
        >
          <label><span className="label">Safe case reference or tracking code</span><input className="field mt-1" value={safeReference} onChange={(event) => setSafeReference(event.target.value)} required /></label>
          <label><span className="label">Statement</span><textarea className="field mt-1 min-h-36" value={statement} onChange={(event) => setStatement(event.target.value)} required /></label>
          <label><span className="label">Contact preference</span><select className="field mt-1" value={contactPreference} onChange={(event) => setContactPreference(event.target.value)}><option>No direct contact</option><option>Email follow-up</option><option>Phone follow-up</option><option>Through counsellor</option></select></label>
          <Button type="submit">Submit witness statement</Button>
        </form>
      </Card>
    </main>
  );
}

export function SafetyCheckinPage() {
  const [trackingCode, setTrackingCode] = useState("");
  const [state, setState] = useState({ feelsSafe: true, threatenedAfterReporting: false, repeatedAfterReporting: false, needsSupport: false });
  const [done, setDone] = useState(false);
  return (
    <main className="page-shell">
      <SectionHeader title="Safety Check-In" eyebrow="Anti-retaliation follow-up"><QuickExit /></SectionHeader>
      <Card className="max-w-2xl">
        {done ? <p className="rounded-md bg-green-50 p-3 text-sm text-safety-green">Check-in recorded. Retaliation indicators are designed to escalate priority for authorized staff.</p> : null}
        <form
          className="mt-4 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            createSafetyCheckin({ trackingCode, ...state });
            setDone(true);
          }}
        >
          <label><span className="label">Tracking code</span><input className="field mt-1" value={trackingCode} onChange={(event) => setTrackingCode(event.target.value)} required /></label>
          {[
            ["feelsSafe", "Do you currently feel safe?"],
            ["threatenedAfterReporting", "Has anyone threatened you after reporting?"],
            ["repeatedAfterReporting", "Has the situation repeated?"],
            ["needsSupport", "Do you need confidential support?"]
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-3 rounded-md border border-slate-200 p-3 text-sm font-semibold text-slate-700">
              <input type="checkbox" checked={Boolean(state[key as keyof typeof state])} onChange={(event) => setState({ ...state, [key]: event.target.checked })} />
              {label}
            </label>
          ))}
          <Button type="submit"><CheckCircle2 size={16} /> Submit check-in</Button>
        </form>
      </Card>
    </main>
  );
}

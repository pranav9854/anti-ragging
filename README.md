# SafeCampus AI

SafeCampus AI is a production-style smart anti-ragging and student safety platform. It supports secure and anonymous incident reporting, explainable risk triage, emergency SOS recording, witness statements, anti-retaliation check-ins, committee case workflows, hotspot intelligence, pattern alerts, and audit-focused administration.

## Problem Statement

Students need a safer way to report ragging, harassment, coercion, intimidation, or retaliation without exposing unnecessary identity data. Institutions need a responsible workflow that prioritizes urgent cases, protects evidence, prevents public enumeration, and keeps staff actions accountable.

## Why This Project Is Unique

- Anonymous and identified reporting are both supported.
- Public tracking uses secure tracking codes, never database UUIDs.
- AI-assisted triage is deterministic and explainable, so the app works without paid AI APIs.
- Hotspot intelligence uses aggregated campus zones instead of exposing sensitive exact locations.
- Pattern detection is labelled as "possible pattern requiring human review" and never declares guilt.
- Anti-retaliation safety check-ins can escalate priority after a report.
- Staff workflows include protected notes, assignment, evidence architecture, and audit logs.

## Tech Stack

- React, Vite, TypeScript
- Tailwind CSS
- React Router
- Supabase PostgreSQL, Auth, Storage, and Realtime-ready schema
- Lucide React icons
- Recharts for analytics

## Local Development

```bash
pnpm install
pnpm run dev
pnpm run typecheck
pnpm run lint
pnpm run build
```

## Environment Variables

Create `.env.local` from `.env.example`:

```bash
VITE_SUPABASE_URL=https://zxfosofoavpnrofgkanw.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
```

Never commit `.env`, `.env.local`, service-role keys, passwords, or private credentials.

If Supabase variables are missing, the app still runs in local demo mode with fictional data. Use `committee@example.com` or `admin@example.com` on the login page to preview protected staff/admin screens in demo mode.

## Supabase Setup

Project name: `anti ragging`  
Project ref: `zxfosofoavpnrofgkanw`

No Supabase CLI or MCP was available in this Codex environment, so migrations are provided locally.

Manual action:

1. Open the Supabase SQL editor for project `zxfosofoavpnrofgkanw`.
2. Run `supabase/migrations/20260710150000_create_safecampus_schema.sql`.
3. Optionally run `supabase/seed/demo_seed.sql` for fictional demo records.
4. Copy the project URL and anon/publishable key into `.env.local`.

## Database and Security Model

The migration creates:

- `profiles`
- `reports`
- `report_private_details`
- `report_status_history`
- `evidence_files`
- `case_assignments`
- `internal_case_notes`
- `risk_assessments`
- `sos_alerts`
- `witness_statements`
- `safety_checkins`
- `campus_zones`
- `pattern_flags`
- `notifications`
- `audit_logs`

RLS is enabled on sensitive tables. Policies are designed so:

- Students can read only their own authenticated reports.
- Anonymous users can insert tightly constrained anonymous reports but cannot enumerate reports.
- Safe tracking uses `track_report_safe(tracking_code)` and returns only public status fields.
- Committee/counsellor/admin roles read operational case data according to staff policies.
- Internal notes, audit logs, private details, and evidence metadata are restricted.
- Ordinary signup creates `student` profiles only.
- Role management requires `super_admin`.

## Storage Model

The migration creates a private `evidence` bucket with:

- `public = false`
- 10 MB file limit
- PNG, JPEG, WEBP, and PDF MIME allow-list
- restricted object read policies
- app-side file size and MIME validation
- unique storage paths under `reports/{reportId}/...`

Evidence access should use short-lived signed URLs from an authorized server-side path for production deployments.

## Anonymous Tracking Design

The app generates non-sequential tracking codes like `SC-XXXX-XXXXX-XXXXX`. The database stores a generated SHA-256 hash for lookup and exposes only the safe RPC result. Anonymous tracking never returns reporter identity, accused private details, internal notes, evidence, staff assignments, or database UUIDs.

## AI-Assisted Triage

The triage engine in `src/services/triage.ts` is deterministic and transparent. It scores structured indicators and text signals such as immediate danger, physical harm, severe injury, blackmail, confinement, weapon mentions, group attack, sexual violence, and retaliation threats.

AI triage is decision support only. It is not proof of guilt, blame, or a final disciplinary decision. Serious cases require human review.

## SOS Limitation

SOS records an urgent alert in the platform and can request browser geolocation after permission. It does not automatically contact police, ambulance, campus security, or government authorities unless a real verified integration is added.

## Demo Instructions

- Submit an anonymous report at `/report`.
- Track it at `/track` using the generated code.
- Try SOS at `/sos`.
- Submit witness information at `/witness`.
- Submit a retaliation follow-up at `/safety-checkin`.
- Log in with `committee@example.com` in demo mode to view `/committee`, `/cases`, `/analytics`, `/hotspots`, and `/patterns`.
- Log in with `admin@example.com` in demo mode to view `/admin/users` and `/audit-log`.

All included demo data is fictional and clearly distinguishable from production records.

## Routes

- `/`
- `/login`
- `/register`
- `/forgot-password`
- `/report`
- `/anonymous-report`
- `/report/success`
- `/track`
- `/sos`
- `/dashboard`
- `/my-reports`
- `/reports/:id`
- `/safety-checkin`
- `/witness`
- `/support`
- `/committee`
- `/cases`
- `/cases/:id`
- `/analytics`
- `/hotspots`
- `/patterns`
- `/admin/users`
- `/audit-log`
- `/settings`

## Deployment Guidance

1. Apply migrations and optional seed data in Supabase.
2. Configure `.env.local` or host environment variables.
3. Run `pnpm run build`.
4. Deploy the `dist` output to Vercel, Netlify, Cloudflare Pages, or any static host.
5. Configure Supabase Auth redirect URLs for your deployed domain.

## Screenshots

Add screenshots here after deployment:

- Landing page
- Report wizard
- Tracking lookup
- Committee dashboard
- Hotspot intelligence

## Future Improvements

- Server-side signed URL endpoint for evidence access.
- Institution-specific emergency contact integration.
- Realtime staff alert subscriptions.
- Dedicated abuse-rate limiting with Edge Functions.
- Optional LLM triage add-on with strict human-review guardrails.
- Exportable audit and compliance reports.

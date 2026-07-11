-- SafeCampus AI core schema for project ref zxfosofoavpnrofgkanw.
-- Apply from Supabase SQL editor or CLI while authenticated as project owner.

create extension if not exists pgcrypto;

do $$ begin
  create type public.user_role as enum ('student', 'witness', 'committee', 'counsellor', 'super_admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.report_status as enum (
    'Submitted',
    'Under Review',
    'Assigned',
    'Investigation in Progress',
    'Support Offered',
    'Action Taken',
    'Resolved',
    'Closed'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.report_severity as enum ('Low', 'Medium', 'High', 'Critical');
exception when duplicate_object then null; end $$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  role public.user_role not null default 'student',
  department text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_email_check check (position('@' in email) > 1)
);

create table if not exists public.campus_zones (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  zone_type text not null,
  privacy_level text not null default 'aggregated',
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  public_tracking_code text not null unique,
  tracking_code_hash text generated always as (encode(digest(public_tracking_code, 'sha256'), 'hex')) stored,
  is_anonymous boolean not null default true,
  title text not null check (char_length(title) between 4 and 180),
  description text not null check (char_length(description) between 20 and 10000),
  category text not null check (category in (
    'Verbal abuse',
    'Physical ragging',
    'Psychological harassment',
    'Forced activity',
    'Cyber harassment',
    'Financial coercion',
    'Sexual harassment',
    'Social exclusion',
    'Threat/intimidation',
    'Other'
  )),
  incident_date date not null,
  incident_time time,
  campus_zone text not null,
  location_detail text,
  physical_harm boolean not null default false,
  threats boolean not null default false,
  repeated boolean not null default false,
  immediate_danger boolean not null default false,
  status public.report_status not null default 'Submitted',
  severity public.report_severity not null default 'Low',
  risk_score integer not null default 0 check (risk_score between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.report_private_details (
  report_id uuid primary key references public.reports(id) on delete cascade,
  reporter_name text,
  reporter_email text,
  reporter_phone text,
  accused_details text,
  witness_details text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.report_status_history (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  old_status public.report_status,
  new_status public.report_status not null,
  changed_by uuid references public.profiles(id) on delete set null,
  public_message text,
  internal_message text,
  created_at timestamptz not null default now()
);

create table if not exists public.evidence_files (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  uploaded_by uuid references public.profiles(id) on delete set null,
  file_name text not null,
  mime_type text not null check (mime_type in ('image/png', 'image/jpeg', 'image/webp', 'application/pdf')),
  size_bytes integer not null check (size_bytes > 0 and size_bytes <= 10485760),
  storage_path text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.case_assignments (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  assigned_to uuid references public.profiles(id) on delete set null,
  assigned_by uuid references public.profiles(id) on delete set null,
  role_context text not null default 'committee',
  created_at timestamptz not null default now(),
  unique (report_id, assigned_to, role_context)
);

create table if not exists public.internal_case_notes (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  note text not null check (char_length(note) between 2 and 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.risk_assessments (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  score integer not null check (score between 0 and 100),
  severity public.report_severity not null,
  signals text[] not null default '{}',
  priority text not null,
  summary text not null,
  human_review_required boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.sos_alerts (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  category text not null,
  note text,
  latitude numeric,
  longitude numeric,
  status text not null default 'Active' check (status in ('Active', 'Acknowledged', 'Closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.witness_statements (
  id uuid primary key default gen_random_uuid(),
  report_id uuid references public.reports(id) on delete set null,
  safe_reference text not null,
  witness_id uuid references public.profiles(id) on delete set null,
  statement text not null check (char_length(statement) between 10 and 10000),
  contact_preference text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.safety_checkins (
  id uuid primary key default gen_random_uuid(),
  report_id uuid references public.reports(id) on delete set null,
  tracking_code_hash text not null,
  feels_safe boolean not null,
  threatened_after_reporting boolean not null default false,
  repeated_after_reporting boolean not null default false,
  needs_support boolean not null default false,
  escalated boolean generated always as (
    threatened_after_reporting or repeated_after_reporting or needs_support or not feels_safe
  ) stored,
  created_at timestamptz not null default now()
);

create table if not exists public.pattern_flags (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  signal_type text not null,
  severity public.report_severity not null,
  evidence text not null,
  status text not null default 'Open' check (status in ('Open', 'Under Review', 'Dismissed', 'Confirmed for action')),
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete cascade,
  report_id uuid references public.reports(id) on delete cascade,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_table text not null,
  target_id uuid,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists idx_reports_status on public.reports(status);
create index if not exists idx_reports_severity on public.reports(severity);
create index if not exists idx_reports_zone on public.reports(campus_zone);
create index if not exists idx_reports_created_at on public.reports(created_at desc);
create index if not exists idx_reports_tracking_hash on public.reports(tracking_code_hash);
create index if not exists idx_status_history_report on public.report_status_history(report_id, created_at desc);
create index if not exists idx_evidence_report on public.evidence_files(report_id);
create index if not exists idx_notes_report on public.internal_case_notes(report_id);
create index if not exists idx_safety_hash on public.safety_checkins(tracking_code_hash);
create index if not exists idx_audit_target on public.audit_logs(target_table, target_id);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists reports_set_updated_at on public.reports;
create trigger reports_set_updated_at before update on public.reports for each row execute function public.set_updated_at();
drop trigger if exists private_details_set_updated_at on public.report_private_details;
create trigger private_details_set_updated_at before update on public.report_private_details for each row execute function public.set_updated_at();
drop trigger if exists notes_set_updated_at on public.internal_case_notes;
create trigger notes_set_updated_at before update on public.internal_case_notes for each row execute function public.set_updated_at();
drop trigger if exists sos_set_updated_at on public.sos_alerts;
create trigger sos_set_updated_at before update on public.sos_alerts for each row execute function public.set_updated_at();

create or replace function public.current_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_role() in ('committee', 'counsellor', 'super_admin'), false)
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_role() = 'super_admin', false)
$$;

create or replace function public.track_report_safe(p_tracking_code text)
returns table (
  public_tracking_code text,
  status public.report_status,
  severity public.report_severity,
  risk_score integer,
  created_at timestamptz,
  updated_at timestamptz,
  public_message text
)
language sql
security definer
set search_path = public
as $$
  select
    r.public_tracking_code,
    r.status,
    r.severity,
    r.risk_score,
    r.created_at,
    r.updated_at,
    coalesce(
      (select h.public_message from public.report_status_history h where h.report_id = r.id and h.public_message is not null order by h.created_at desc limit 1),
      'Your report is recorded and will be reviewed by authorized staff.'
    ) as public_message
  from public.reports r
  where r.tracking_code_hash = encode(digest(p_tracking_code, 'sha256'), 'hex')
  limit 1;
$$;

alter table public.profiles enable row level security;
alter table public.campus_zones enable row level security;
alter table public.reports enable row level security;
alter table public.report_private_details enable row level security;
alter table public.report_status_history enable row level security;
alter table public.evidence_files enable row level security;
alter table public.case_assignments enable row level security;
alter table public.internal_case_notes enable row level security;
alter table public.risk_assessments enable row level security;
alter table public.sos_alerts enable row level security;
alter table public.witness_statements enable row level security;
alter table public.safety_checkins enable row level security;
alter table public.pattern_flags enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists "profiles own read" on public.profiles;
create policy "profiles own read" on public.profiles for select using (id = auth.uid() or public.is_staff());
drop policy if exists "profiles student insert self" on public.profiles;
create policy "profiles student insert self" on public.profiles for insert with check (id = auth.uid() and role = 'student');
drop policy if exists "profiles own nonrole update" on public.profiles;
create policy "profiles own nonrole update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = public.current_role());
drop policy if exists "profiles admin role management" on public.profiles;
create policy "profiles admin role management" on public.profiles for all using (public.is_super_admin()) with check (public.is_super_admin());

drop policy if exists "campus zones readable" on public.campus_zones;
create policy "campus zones readable" on public.campus_zones for select using (true);
drop policy if exists "campus zones staff write" on public.campus_zones;
create policy "campus zones staff write" on public.campus_zones for all using (public.is_super_admin()) with check (public.is_super_admin());

drop policy if exists "reports public anonymous insert" on public.reports;
create policy "reports public anonymous insert" on public.reports for insert to anon, authenticated with check (
  public_tracking_code like 'SC-%' and reporter_id is null and is_anonymous is true
);
drop policy if exists "reports identified owner insert" on public.reports;
create policy "reports identified owner insert" on public.reports for insert to authenticated with check (
  reporter_id = auth.uid() and is_anonymous is false
);
drop policy if exists "reports owner read" on public.reports;
create policy "reports owner read" on public.reports for select to authenticated using (reporter_id = auth.uid());
drop policy if exists "reports staff read update" on public.reports;
create policy "reports staff read update" on public.reports for all to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists "private details staff only" on public.report_private_details;
create policy "private details staff only" on public.report_private_details for all to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "private details owner insert" on public.report_private_details;
create policy "private details owner insert" on public.report_private_details for insert to authenticated with check (
  exists (select 1 from public.reports r where r.id = report_id and r.reporter_id = auth.uid() and r.is_anonymous = false)
);

drop policy if exists "status history public read own" on public.report_status_history;
create policy "status history public read own" on public.report_status_history for select to authenticated using (
  exists (select 1 from public.reports r where r.id = report_id and r.reporter_id = auth.uid()) or public.is_staff()
);
drop policy if exists "status history staff write" on public.report_status_history;
create policy "status history staff write" on public.report_status_history for insert to authenticated with check (public.is_staff());

drop policy if exists "evidence metadata restricted" on public.evidence_files;
create policy "evidence metadata restricted" on public.evidence_files for select to authenticated using (
  public.is_staff() or exists (select 1 from public.reports r where r.id = report_id and r.reporter_id = auth.uid())
);
drop policy if exists "evidence metadata insert linked" on public.evidence_files;
create policy "evidence metadata insert linked" on public.evidence_files for insert to authenticated with check (
  public.is_staff() or exists (select 1 from public.reports r where r.id = report_id and r.reporter_id = auth.uid())
);
drop policy if exists "evidence metadata anonymous insert linked" on public.evidence_files;
create policy "evidence metadata anonymous insert linked" on public.evidence_files for insert to anon with check (
  exists (select 1 from public.reports r where r.id = report_id and r.is_anonymous = true)
);

drop policy if exists "case assignments staff" on public.case_assignments;
create policy "case assignments staff" on public.case_assignments for all to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "internal notes staff" on public.internal_case_notes;
create policy "internal notes staff" on public.internal_case_notes for all to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "risk staff or owner" on public.risk_assessments;
create policy "risk staff or owner" on public.risk_assessments for select to authenticated using (
  public.is_staff() or exists (select 1 from public.reports r where r.id = report_id and r.reporter_id = auth.uid())
);
drop policy if exists "risk staff insert" on public.risk_assessments;
create policy "risk staff insert" on public.risk_assessments for insert to authenticated with check (public.is_staff());
drop policy if exists "risk report submitter insert" on public.risk_assessments;
create policy "risk report submitter insert" on public.risk_assessments for insert to anon, authenticated with check (
  exists (
    select 1 from public.reports r
    where r.id = report_id
      and (r.is_anonymous = true or r.reporter_id = auth.uid() or public.is_staff())
  )
);

drop policy if exists "sos insert public" on public.sos_alerts;
create policy "sos insert public" on public.sos_alerts for insert to anon, authenticated with check (status = 'Active');
drop policy if exists "sos staff read update" on public.sos_alerts;
create policy "sos staff read update" on public.sos_alerts for all to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists "witness insert public" on public.witness_statements;
create policy "witness insert public" on public.witness_statements for insert to anon, authenticated with check (char_length(statement) >= 10);
drop policy if exists "witness staff read" on public.witness_statements;
create policy "witness staff read" on public.witness_statements for select to authenticated using (public.is_staff());

drop policy if exists "safety checkin insert public" on public.safety_checkins;
create policy "safety checkin insert public" on public.safety_checkins for insert to anon, authenticated with check (tracking_code_hash is not null);
drop policy if exists "safety checkin staff read" on public.safety_checkins;
create policy "safety checkin staff read" on public.safety_checkins for select to authenticated using (public.is_staff());

drop policy if exists "pattern staff only" on public.pattern_flags;
create policy "pattern staff only" on public.pattern_flags for all to authenticated using (public.is_staff()) with check (public.is_staff());
drop policy if exists "notifications owner" on public.notifications;
create policy "notifications owner" on public.notifications for select to authenticated using (profile_id = auth.uid());
drop policy if exists "notifications staff insert" on public.notifications;
create policy "notifications staff insert" on public.notifications for insert to authenticated with check (public.is_staff());
drop policy if exists "audit admin read" on public.audit_logs;
create policy "audit admin read" on public.audit_logs for select to authenticated using (public.is_super_admin());
drop policy if exists "audit staff insert" on public.audit_logs;
create policy "audit staff insert" on public.audit_logs for insert to authenticated with check (public.is_staff());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('evidence', 'evidence', false, 10485760, array['image/png', 'image/jpeg', 'image/webp', 'application/pdf'])
on conflict (id) do update set
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];

drop policy if exists "evidence object insert public" on storage.objects;
create policy "evidence object insert public" on storage.objects for insert to anon, authenticated with check (
  bucket_id = 'evidence' and (storage.foldername(name))[1] = 'reports'
);
drop policy if exists "evidence object staff read" on storage.objects;
create policy "evidence object staff read" on storage.objects for select to authenticated using (
  bucket_id = 'evidence' and public.is_staff()
);
drop policy if exists "evidence object owner read" on storage.objects;
create policy "evidence object owner read" on storage.objects for select to authenticated using (
  bucket_id = 'evidence'
  and exists (
    select 1
    from public.evidence_files e
    join public.reports r on r.id = e.report_id
    where e.storage_path = storage.objects.name and r.reporter_id = auth.uid()
  )
);

insert into public.campus_zones (name, zone_type) values
  ('Hostel blocks', 'residential'),
  ('Academic blocks', 'academic'),
  ('Cafeteria', 'common'),
  ('Playground', 'common'),
  ('Parking', 'transit'),
  ('Transport area', 'transit'),
  ('Other zones', 'other')
on conflict (name) do nothing;

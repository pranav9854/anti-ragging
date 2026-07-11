-- Idempotent fictional demo seed for SafeCampus AI.
-- Uses fictional data only. Apply after the core schema migration.

insert into public.campus_zones (name, zone_type) values
  ('Hostel blocks', 'residential'),
  ('Academic blocks', 'academic'),
  ('Cafeteria', 'common'),
  ('Playground', 'common'),
  ('Parking', 'transit'),
  ('Transport area', 'transit'),
  ('Other zones', 'other')
on conflict (name) do nothing;

insert into public.reports (
  id,
  public_tracking_code,
  is_anonymous,
  title,
  description,
  category,
  incident_date,
  incident_time,
  campus_zone,
  location_detail,
  physical_harm,
  threats,
  repeated,
  immediate_danger,
  status,
  severity,
  risk_score,
  created_at,
  updated_at
) values
  (
    '10000000-0000-4000-8000-000000000001',
    'SC-DEMO-LOW01',
    true,
    'Demo low risk verbal humiliation',
    'Fictional demo report: repeated name calling near academic steps after class.',
    'Verbal abuse',
    current_date - interval '20 days',
    '17:40',
    'Academic blocks',
    'Demo academic wing',
    false,
    false,
    false,
    false,
    'Submitted',
    'Low',
    18,
    now() - interval '20 days',
    now() - interval '20 days'
  ),
  (
    '10000000-0000-4000-8000-000000000002',
    'SC-DEMO-MED02',
    true,
    'Demo medium forced activity',
    'Fictional demo report: students were pressured into humiliating activities at lunch for multiple days.',
    'Forced activity',
    current_date - interval '15 days',
    '13:20',
    'Cafeteria',
    'Demo cafeteria corridor',
    false,
    false,
    true,
    false,
    'Under Review',
    'Medium',
    42,
    now() - interval '15 days',
    now() - interval '12 days'
  ),
  (
    '10000000-0000-4000-8000-000000000003',
    'SC-DEMO-HIGH3',
    true,
    'Demo high risk intimidation',
    'Fictional demo report: threats and blackmail about sharing a video in the transport area.',
    'Threat/intimidation',
    current_date - interval '8 days',
    '19:05',
    'Transport area',
    'Demo bus bay',
    false,
    true,
    true,
    false,
    'Assigned',
    'High',
    68,
    now() - interval '8 days',
    now() - interval '7 days'
  ),
  (
    '10000000-0000-4000-8000-000000000004',
    'SC-DEMO-CRIT4',
    true,
    'Demo critical hostel assault',
    'Fictional demo report: group assault with severe injury and retaliation threat in a hostel block.',
    'Physical ragging',
    current_date - interval '3 days',
    '22:15',
    'Hostel blocks',
    'Demo hostel block B',
    true,
    true,
    true,
    true,
    'Investigation in Progress',
    'Critical',
    95,
    now() - interval '3 days',
    now() - interval '2 days'
  )
on conflict (id) do update set
  status = excluded.status,
  severity = excluded.severity,
  risk_score = excluded.risk_score,
  updated_at = excluded.updated_at;

insert into public.risk_assessments (report_id, score, severity, signals, priority, summary, human_review_required)
values
  ('10000000-0000-4000-8000-000000000001', 18, 'Low', array['Verbal abuse category'], 'Routine review with supportive follow-up', 'Demo decision-support triage. Not proof of guilt.', false),
  ('10000000-0000-4000-8000-000000000002', 42, 'Medium', array['Repeated targeting', 'Forced activity category'], 'Review within one working day', 'Demo decision-support triage. Not proof of guilt.', true),
  ('10000000-0000-4000-8000-000000000003', 68, 'High', array['Threat or intimidation', 'Blackmail or coercion'], 'Same-day committee review', 'Demo decision-support triage. Not proof of guilt.', true),
  ('10000000-0000-4000-8000-000000000004', 95, 'Critical', array['Immediate danger', 'Physical assault or harm', 'Group attack signal', 'Retaliation threat'], 'Immediate committee review and student safety contact', 'Demo decision-support triage. Not proof of guilt.', true)
on conflict do nothing;

insert into public.report_status_history (report_id, old_status, new_status, public_message, internal_message)
values
  ('10000000-0000-4000-8000-000000000001', null, 'Submitted', 'Your report has been submitted.', 'Demo seed created.'),
  ('10000000-0000-4000-8000-000000000002', 'Submitted', 'Under Review', 'Your report is under review.', 'Demo seed status update.'),
  ('10000000-0000-4000-8000-000000000003', 'Under Review', 'Assigned', 'Your report has been assigned for review.', 'Demo seed assignment.'),
  ('10000000-0000-4000-8000-000000000004', 'Assigned', 'Investigation in Progress', 'Your report is being investigated by authorized staff.', 'Demo seed critical workflow.')
on conflict do nothing;

insert into public.pattern_flags (id, title, signal_type, severity, evidence)
values
  ('20000000-0000-4000-8000-000000000001', 'Possible repeated hostel block incidents', 'Repeated location', 'High', 'Fictional demo data shows multiple higher-risk reports around hostel blocks. Human review required.'),
  ('20000000-0000-4000-8000-000000000002', 'Possible evening transport-area escalation', 'Time window and category', 'Medium', 'Fictional demo data shows evening intimidation in transport areas. Human review required.')
on conflict (id) do update set title = excluded.title, evidence = excluded.evidence;

insert into public.sos_alerts (id, category, note, status, created_at, updated_at)
values (
  '30000000-0000-4000-8000-000000000001',
  'Immediate danger',
  'Fictional demo SOS alert. Does not contact emergency services.',
  'Active',
  now() - interval '1 day',
  now() - interval '1 day'
)
on conflict (id) do update set status = excluded.status, updated_at = excluded.updated_at;

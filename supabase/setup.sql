-- Hedrad website database setup: admin accounts and FAQ questions.
-- Run once in Supabase > SQL Editor. It only adds things: no content or existing rule is changed.
-- It is safe to run again.

begin;

-- 1. ADMIN ACCOUNTS: lets more than one account manage the website content.

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Nobody can read or change this list from the website. Only this SQL Editor can.
alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;

create or replace function public.is_hedrad_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
$$;

revoke all on function public.is_hedrad_admin() from public, anon;
grant execute on function public.is_hedrad_admin() to authenticated;

-- Keep the current admin account working.
insert into public.admin_users (user_id)
select id from auth.users where id = 'c0115cf4-aa37-4c2b-9b4f-42377119b996'
on conflict do nothing;

drop policy if exists "Hedrad admins manage content" on public.website_content;
create policy "Hedrad admins manage content" on public.website_content
  for all to authenticated
  using (public.is_hedrad_admin())
  with check (public.is_hedrad_admin());

drop policy if exists "Hedrad admins manage files" on storage.objects;
create policy "Hedrad admins manage files" on storage.objects
  for all to authenticated
  using (bucket_id in ('project-images', 'brochures', 'technical-reports') and public.is_hedrad_admin())
  with check (bucket_id in ('project-images', 'brochures', 'technical-reports') and public.is_hedrad_admin());

-- 2. FAQ QUESTIONS sent from the Home page.
-- pending = new, published = on the website, hidden = saved but not on the website.

create table if not exists public.faq_questions (
  id uuid primary key default gen_random_uuid(),
  question text not null check (char_length(question) between 3 and 1000),
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

-- Also upgrades the table if an earlier version of this file was already run. Saved questions are kept.
alter table public.faq_questions add column if not exists answer text;
alter table public.faq_questions add column if not exists source text not null default 'visitor';
alter table public.faq_questions drop constraint if exists faq_questions_status_check;
alter table public.faq_questions drop constraint if exists faq_questions_source_check;
alter table public.faq_questions drop constraint if exists faq_questions_answer_check;
alter table public.faq_questions drop constraint if exists faq_published_needs_answer;
update public.faq_questions set status = 'hidden' where status = 'reviewed';
alter table public.faq_questions
  add constraint faq_questions_status_check check (status in ('pending', 'published', 'hidden')),
  add constraint faq_questions_source_check check (source in ('visitor', 'website', 'admin')),
  add constraint faq_questions_answer_check check (char_length(answer) <= 3000),
  add constraint faq_published_needs_answer check (status <> 'published' or char_length(trim(coalesce(answer, ''))) > 0);
drop function if exists public.submit_faq_question(text, text, text);

create index if not exists faq_questions_created_at on public.faq_questions (created_at);

-- Visitors can read published questions only, and can add a question only through the function below.
alter table public.faq_questions enable row level security;
revoke all on public.faq_questions from anon, authenticated;
grant select (question, answer, status, created_at) on public.faq_questions to anon;
grant select, insert, update, delete on public.faq_questions to authenticated;

drop policy if exists "Visitors read published FAQs" on public.faq_questions;
create policy "Visitors read published FAQs" on public.faq_questions
  for select to anon using (status = 'published');

drop policy if exists "Hedrad admins manage FAQs" on public.faq_questions;
create policy "Hedrad admins manage FAQs" on public.faq_questions
  for all to authenticated
  using (public.is_hedrad_admin())
  with check (public.is_hedrad_admin());

create or replace function public.submit_faq_question(p_question text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- The same question is already waiting under New questions.
  if exists (
    select 1 from public.faq_questions
    where question = trim(p_question) and status = 'pending'
  ) then
    return;
  end if;
  -- Spam limit for the whole website.
  if (select count(*) from public.faq_questions where created_at > now() - interval '1 hour') >= 60 then
    raise exception 'Too many questions. Try again later.';
  end if;
  insert into public.faq_questions (question) values (trim(p_question));
end;
$$;

revoke all on function public.submit_faq_question(text) from public;
grant execute on function public.submit_faq_question(text) to anon, authenticated;

-- 3. THE 12 QUESTIONS that were already on the Home page.
-- Added only the first time, so running this file again does not undo edits or bring back deleted questions.

insert into public.faq_questions (id, question, answer, status, source, created_at)
select id, question, answer, 'published', 'website', timestamptz '2026-01-01 00:00:00+00' + position * interval '1 minute'
from (values
  ('7b1f0c20-3d5a-4e61-8c42-1a2b3c4d5e01'::uuid, 'Where can the panels be used?', 'Primarily homes and warehouses: exterior walls, internal walls, partitions, floors and roofing. They are also used in doors, platforms, fixtures, custom furniture and packaging.', 1),
  ('7b1f0c20-3d5a-4e61-8c42-1a2b3c4d5e02'::uuid, 'Which panel configuration fits my project?', 'For walls, partitions and roofs, our reference configuration is a 100 mm panel: an 84 mm Kraft paper honeycomb core between two 8 mm cement boards. Other thicknesses and face materials are available. Share your brief and we will recommend one.', 2),
  ('7b1f0c20-3d5a-4e61-8c42-1a2b3c4d5e03'::uuid, 'What technical information is available?', 'Information on fire behaviour, sound, thermal behaviour, structural checks and life cycle assessment. [Request technical information](enquire.html?type=technical#enquire).', 3),
  ('7b1f0c20-3d5a-4e61-8c42-1a2b3c4d5e04'::uuid, 'How do I begin?', 'Tell us your application, location and requirement using the form, or write to connect@hedrad.in.', 4),
  ('7b1f0c20-3d5a-4e61-8c42-1a2b3c4d5e05'::uuid, 'What are the hexagon cores made of?', 'Specially treated Kraft paper derived from wood cellulose fibre.', 5),
  ('7b1f0c20-3d5a-4e61-8c42-1a2b3c4d5e06'::uuid, 'What sizes do the honeycomb cores come in?', 'Cell size typically ranges from 10 mm to 50 mm. Core thickness is chosen for the application.', 6),
  ('7b1f0c20-3d5a-4e61-8c42-1a2b3c4d5e07'::uuid, 'What face materials are used?', 'Options range from cement fibre board to aluminium, wood, steel, fibreglass, laminate and glass.', 7),
  ('7b1f0c20-3d5a-4e61-8c42-1a2b3c4d5e08'::uuid, 'What do the panels replace?', 'They are an alternative to concrete, wood and steel, and to conventional materials such as plywood and polyurethane foam, depending on the application.', 8),
  ('7b1f0c20-3d5a-4e61-8c42-1a2b3c4d5e09'::uuid, 'What kinds of buildings can be built?', 'Stand-alone independent homes up to two floors, and terrace add-ons to existing homes.', 9),
  ('7b1f0c20-3d5a-4e61-8c42-1a2b3c4d5e10'::uuid, 'Do I need to vacate while you build a terrace extension?', 'No. Panels are prepared to a custom plan and assembled on site, so you can usually stay while the work happens. There is minimal noise from electrical hand tools.', 10),
  ('7b1f0c20-3d5a-4e61-8c42-1a2b3c4d5e11'::uuid, 'Can I hang heavy things on a panel wall?', 'Heavy fixtures need a reinforced spot in the panel. Tell us what you plan to mount, and where, before the panels are made.', 11),
  ('7b1f0c20-3d5a-4e61-8c42-1a2b3c4d5e12'::uuid, 'Who has Hedrad worked with?', 'International organisations, government bodies and NGOs in India, corporate houses and individual home owners.', 12)
) as original (id, question, answer, position)
where not exists (select 1 from public.faq_questions where source = 'website');

commit;

-- Make the new table available to the website immediately.
notify pgrst, 'reload schema';

-- TO ADD ANOTHER ADMIN
-- 1. Supabase > Authentication > Users > Add user (email and password).
-- 2. Put that email below, remove the two dashes at the start of each line, and run only these lines:
-- insert into public.admin_users (user_id)
-- select id from auth.users where email = 'client@example.com'
-- on conflict do nothing;

-- TO REMOVE AN ADMIN
-- delete from public.admin_users
-- where user_id = (select id from auth.users where email = 'client@example.com');

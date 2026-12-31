-- Lets the admin add their own questions in the FAQs tab.
-- Run once in Supabase > SQL Editor, after setup.sql. No saved question is changed.

begin;

alter table public.faq_questions drop constraint if exists faq_questions_source_check;
alter table public.faq_questions
  add constraint faq_questions_source_check check (source in ('visitor', 'website', 'admin'));

-- The existing rule "Hedrad admins manage FAQs" still allows admin accounts only.
grant insert on public.faq_questions to authenticated;

commit;

notify pgrst, 'reload schema';

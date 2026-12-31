-- Fix: a question that was asked before (for example "test") did not reach the admin panel when it was sent again.
-- Run once in Supabase > SQL Editor. No saved question is changed.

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

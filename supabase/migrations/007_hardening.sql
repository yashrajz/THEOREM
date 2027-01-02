-- Profiles: users may edit only harmless columns (blocks email squatting)
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (full_name, avatar_url, college, graduation_year, bio, theme_preference, updated_at) on public.profiles to authenticated;
update public.profiles p set email = u.email from auth.users u where p.id = u.id and p.email is distinct from u.email;

-- Remove personal spreadsheet history
update public.problems set source_status = null, source_notes = null, source_revisit = null;

-- Hide authors of experiences
revoke select on public.interview_experiences from anon, authenticated;
grant select (id, company_name, job_role, round_details, questions_asked, preparation_advice, interview_date, status, created_at)
  on public.interview_experiences to anon, authenticated;

-- is_admin answers only about the caller
create or replace function public.is_admin(check_user_id uuid default auth.uid())
returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.user_roles where user_id = check_user_id and check_user_id = auth.uid() and role = 'admin');
$$;

-- Server-side size limits (not valid: old rows are left alone)
alter table public.interview_experiences add constraint experience_len check (
  char_length(company_name) <= 100 and char_length(job_role) <= 100 and char_length(round_details) <= 3000
  and char_length(questions_asked) <= 3000 and coalesce(char_length(preparation_advice), 0) <= 3000) not valid;
alter table public.user_notes add constraint note_len check (
  char_length(approach || logic || time_complexity || space_complexity || mistakes || observations || content) <= 30000) not valid;
alter table public.profiles add constraint profile_len check (
  coalesce(char_length(full_name), 0) <= 100 and coalesce(char_length(college), 0) <= 200 and coalesce(char_length(bio), 0) <= 1000) not valid;
alter table public.custom_lists add constraint list_len check (char_length(name) <= 80 and coalesce(char_length(description), 0) <= 500) not valid;
alter table public.bookmarks add constraint bookmark_len check (char_length(entity_id) <= 200) not valid;

create or replace function public.limit_pending_experiences() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.interview_experiences where user_id = new.user_id and status = 'pending') >= 5 then
    raise exception 'You already have 5 submissions waiting for review.';
  end if;
  return new;
end $$;
create trigger limit_pending_experiences before insert on public.interview_experiences
  for each row execute function public.limit_pending_experiences();

-- Transactional, non-destructive import. dry_run only counts.
create or replace function public.import_problems(rows jsonb, dry_run boolean default true)
returns jsonb language plpgsql set search_path = public as $$
declare r record; ph uuid; cat uuid; sub uuid; old public.problems; n int := 0; c int := 0; u int := 0;
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  for r in select * from jsonb_to_recordset(rows) as x(sr_no int, title text, slug text, phase text, phase_order int,
      phase_slug text, topic text, topic_slug text, subtopic text, subtopic_slug text, url text, platform text, difficulty int) loop
    select * into old from problems where slug = r.slug;
    if not found then n := n + 1;
    elsif (old.title, old.external_url, old.difficulty) is distinct from
          (r.title, coalesce(r.url, old.external_url), coalesce(r.difficulty, old.difficulty)) then c := c + 1;
    else u := u + 1; continue;
    end if;
    if dry_run then continue; end if;
    ph := null; cat := null; sub := null;
    if r.phase <> '' then
      insert into phases (name, slug, display_order) values (r.phase, r.phase_slug, r.phase_order) on conflict do nothing;
      select id into ph from phases where name = r.phase;
    end if;
    if r.topic <> '' then
      insert into categories (name, slug, phase_id) values (r.topic, r.topic_slug, ph) on conflict do nothing;
      select id into cat from categories where name = r.topic;
    end if;
    if cat is not null and r.subtopic <> '' then
      insert into subcategories (category_id, slug, name) values (cat, r.subtopic_slug, r.subtopic) on conflict do nothing;
      select id into sub from subcategories where category_id = cat and slug = r.subtopic_slug;
    end if;
    insert into problems (sr_no, slug, title, phase_id, category_id, subcategory_id, external_url, platform, difficulty, has_missing_link)
    values (r.sr_no, r.slug, r.title, ph, cat, sub, r.url, r.platform, r.difficulty, r.url is null)
    on conflict (slug) do update set title = excluded.title,
      external_url = coalesce(excluded.external_url, problems.external_url),
      platform = case when excluded.external_url is null then problems.platform else excluded.platform end,
      difficulty = coalesce(excluded.difficulty, problems.difficulty),
      has_missing_link = coalesce(excluded.external_url, problems.external_url) is null,
      updated_at = now();
  end loop;
  return jsonb_build_object('new', n, 'changed', c, 'unchanged', u);
end $$;
revoke execute on function public.import_problems(jsonb, boolean) from public, anon;
grant execute on function public.import_problems(jsonb, boolean) to authenticated;

create or replace function public.delete_own_account() returns void
language sql security definer set search_path = public as $$ delete from auth.users where id = auth.uid(); $$;
revoke execute on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;

-- Summaries skipped because 004 inserted these topics before 006
update public.topics t set summary = v.summary, display_order = v.o from (values
  ('acid-properties', 'Atomicity, Consistency, Isolation, Durability and transaction lifecycle states.', 0),
  ('normalization', 'Functional dependencies, anomalies, lossless joins, and decomposition rules.', 1),
  ('indexing', 'Clustered vs non-clustered indexes, hash indexes, and B+ tree traversal.', 2),
  ('concurrency-control', 'Two-phase locking, isolation levels, serializability, and deadlock prevention.', 3)
) v(slug, summary, o), public.subjects s
where s.slug = 'dbms' and t.subject_id = s.id and t.slug = v.slug and t.summary is null;

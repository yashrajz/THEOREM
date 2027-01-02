insert into auth.users values ('00000000-0000-0000-0000-00000000000a','a@x.com'), ('00000000-0000-0000-0000-00000000000d','admin@x.com');
insert into user_roles (user_id, role) values ('00000000-0000-0000-0000-00000000000d','admin');
set role authenticated; set app.uid = '00000000-0000-0000-0000-00000000000a';
do $$ begin update profiles set email = 'v@x.com'; raise exception 'email is writable'; exception when insufficient_privilege then null; end $$;
update profiles set bio = 'ok' where id = auth.uid();
do $$ begin perform import_problems('[]'); raise exception 'non-admin import'; exception when raise_exception then if sqlerrm <> 'Admins only' then raise; end if; end $$;
do $$ begin perform user_id from interview_experiences; raise exception 'author visible'; exception when insufficient_privilege then null; end $$;
insert into interview_experiences (user_id, company_name, job_role, round_details, questions_asked) values (auth.uid(), 'Co', 'SDE', 'r1', 'q1');
set app.uid = '00000000-0000-0000-0000-00000000000d';
do $$
declare row jsonb; res jsonb; s text;
begin
  select jsonb_build_array(jsonb_build_object('sr_no', sr_no, 'slug', slug, 'title', title, 'phase', '', 'topic', '', 'url', null, 'difficulty', difficulty)), slug
    into row, s from problems where external_url is not null limit 1;
  update problems set is_published = false where slug = s;
  res := import_problems(row, false);
  assert exists (select 1 from problems where slug = s and external_url is not null and not is_published), 'import destroyed data';
  res := import_problems(jsonb_build_array(jsonb_build_object('sr_no', 999, 'slug', 'new-999', 'title', 'New', 'phase', 'P', 'phase_slug', 'p', 'phase_order', 10, 'topic', 'T', 'topic_slug', 't', 'subtopic', 'S', 'subtopic_slug', 's', 'url', 'https://a.b', 'difficulty', 1)), false);
  assert (res->>'new')::int = 1, 'insert failed';
end $$;
reset role; set app.uid = '';
delete from auth.users;

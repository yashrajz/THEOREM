-- THEOREM — Complete PostgreSQL Schema & Row Level Security
-- Target: Supabase PostgreSQL

create extension if not exists "pgcrypto";

-- =============================================================================
-- 1. USERS & ROLES
-- =============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  avatar_url text,
  college text,
  graduation_year integer,
  bio text,
  leaderboard_opt_in boolean not null default false,
  theme_preference text not null default 'light' check (theme_preference in ('light', 'dark', 'system')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

-- Security-definer helper for RLS admin checks
create or replace function public.is_admin(check_user_id uuid default auth.uid())
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = check_user_id
      and role = 'admin'
  );
$$;

-- Auto-create profile + default user role on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'user')
  on conflict (user_id, role) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================================
-- 2. DSA PROBLEM BANK & IMPORT PIPELINE
-- =============================================================================
create table if not exists public.phases (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  display_order integer not null,
  description text,
  dependency_rule text not null default 'Multi-concept problems are placed under the topic that appears later in the course.',
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  phase_id uuid references public.phases(id) on delete set null,
  slug text not null unique,
  name text not null unique,
  display_order integer not null default 0,
  summary_d1 integer not null default 0,
  summary_d2 integer not null default 0,
  summary_d3 integer not null default 0,
  summary_d4 integer not null default 0,
  summary_d5 integer not null default 0,
  summary_total integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.subcategories (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  slug text not null,
  name text not null,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (category_id, slug)
);

create table if not exists public.import_batches (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  uploaded_by uuid references auth.users(id) on delete set null,
  total_detected integer not null default 0,
  valid_count integer not null default 0,
  missing_links_count integer not null default 0,
  duplicate_count integer not null default 0,
  error_count integer not null default 0,
  imported_count integer not null default 0,
  status text not null default 'preview' check (status in ('preview', 'committed', 'failed')),
  created_at timestamptz not null default now()
);

create table if not exists public.problems (
  id uuid primary key default gen_random_uuid(),
  sr_no integer not null,
  sub_sr_no integer,
  slug text not null unique,
  title text not null,
  phase_id uuid references public.phases(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  subcategory_id uuid references public.subcategories(id) on delete set null,
  external_url text,
  platform text,
  difficulty integer check (difficulty between 1 and 5),
  has_missing_link boolean not null default false,
  is_published boolean not null default true,
  source_status text,
  source_notes text,
  source_revisit text,
  import_batch_id uuid references public.import_batches(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_problems_phase on public.problems(phase_id);
create index if not exists idx_problems_category on public.problems(category_id);
create index if not exists idx_problems_difficulty on public.problems(difficulty);
create index if not exists idx_problems_platform on public.problems(platform);
create index if not exists idx_problems_published on public.problems(is_published);

create table if not exists public.import_errors (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.import_batches(id) on delete cascade,
  excel_row integer,
  problem_name text,
  error_type text not null,
  message text not null,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

-- =============================================================================
-- 3. PERSONAL TRACKING (STRICTLY PRIVATE PER USER)
-- =============================================================================
create table if not exists public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  problem_id uuid not null references public.problems(id) on delete cascade,
  is_solved boolean not null default false,
  solved_at timestamptz,
  revisit_status text not null default 'none' check (revisit_status in ('none', 'revisit', 'can_revisit', 'done')),
  updated_at timestamptz not null default now(),
  unique (user_id, problem_id)
);

create index if not exists idx_user_progress_user on public.user_progress(user_id);

create table if not exists public.user_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  problem_id uuid not null references public.problems(id) on delete cascade,
  approach text not null default '',
  logic text not null default '',
  time_complexity text not null default '',
  space_complexity text not null default '',
  mistakes text not null default '',
  observations text not null default '',
  content text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, problem_id)
);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entity_type text not null check (entity_type in ('problem', 'tutorial', 'interview_question', 'resource', 'roadmap')),
  entity_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, entity_type, entity_id)
);

create table if not exists public.custom_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.custom_list_problems (
  list_id uuid not null references public.custom_lists(id) on delete cascade,
  problem_id uuid not null references public.problems(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (list_id, problem_id)
);

create table if not exists public.daily_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_date date not null default current_date,
  problems_solved integer not null default 0,
  notes_updated integer not null default 0,
  minutes_studied integer not null default 0,
  unique (user_id, activity_date)
);

create table if not exists public.user_goals (
  user_id uuid primary key references auth.users(id) on delete cascade,
  daily_problem_target integer not null default 3,
  daily_study_minutes integer not null default 90,
  weekly_learning_target integer not null default 15,
  updated_at timestamptz not null default now()
);

-- =============================================================================
-- 4. CORE SUBJECT LEARNING LIBRARY
-- =============================================================================
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  is_published boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  slug text not null,
  title text not null,
  summary text,
  display_order integer not null default 0,
  unique (subject_id, slug)
);

create table if not exists public.tutorials (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  topic_id uuid references public.topics(id) on delete set null,
  slug text not null unique,
  title text not null,
  content_markdown text not null,
  short_notes text,
  is_published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid references public.subjects(id) on delete set null,
  topic_id uuid references public.topics(id) on delete set null,
  title text not null,
  description text,
  resource_type text not null default 'pdf' check (resource_type in ('pdf', 'link', 'cheatsheet')),
  storage_path text,
  file_size_bytes bigint,
  is_published boolean not null default false,
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- =============================================================================
-- 5. INTERVIEW PREPARATION
-- =============================================================================
create table if not exists public.interview_questions (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid references public.subjects(id) on delete set null,
  category text not null default 'technical' check (category in ('technical', 'hr', 'behavioral', 'project')),
  question text not null,
  short_answer text not null,
  detailed_explanation text,
  example text,
  important_points text[] default '{}',
  difficulty integer check (difficulty between 1 and 5),
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  overview text,
  hiring_pattern text,
  focus_areas text[] default '{}',
  is_published boolean not null default true
);

create table if not exists public.interview_experiences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  company_name text not null,
  job_role text not null,
  round_details text not null,
  questions_asked text not null,
  preparation_advice text,
  interview_date date,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

-- =============================================================================
-- 6. ROADMAPS & PROGRESS
-- =============================================================================
create table if not exists public.roadmaps (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  level text,
  duration text,
  is_published boolean not null default true,
  display_order integer not null default 0
);

create table if not exists public.roadmap_steps (
  id uuid primary key default gen_random_uuid(),
  roadmap_id uuid not null references public.roadmaps(id) on delete cascade,
  title text not null,
  description text,
  topics text[] default '{}',
  prerequisites text[] default '{}',
  project_suggestion text,
  step_order integer not null default 0
);

create table if not exists public.roadmap_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  step_id uuid not null references public.roadmap_steps(id) on delete cascade,
  is_completed boolean not null default false,
  notes text default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, step_id)
);

-- =============================================================================
-- 7. ROW LEVEL SECURITY POLICIES
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.phases enable row level security;
alter table public.categories enable row level security;
alter table public.subcategories enable row level security;
alter table public.import_batches enable row level security;
alter table public.problems enable row level security;
alter table public.import_errors enable row level security;
alter table public.user_progress enable row level security;
alter table public.user_notes enable row level security;
alter table public.bookmarks enable row level security;
alter table public.custom_lists enable row level security;
alter table public.custom_list_problems enable row level security;
alter table public.daily_activity enable row level security;
alter table public.user_goals enable row level security;
alter table public.subjects enable row level security;
alter table public.topics enable row level security;
alter table public.tutorials enable row level security;
alter table public.resources enable row level security;
alter table public.interview_questions enable row level security;
alter table public.companies enable row level security;
alter table public.interview_experiences enable row level security;
alter table public.roadmaps enable row level security;
alter table public.roadmap_steps enable row level security;
alter table public.roadmap_progress enable row level security;

-- Public read policies for published catalog content
create policy "Public read phases" on public.phases for select using (true);
create policy "Admin manage phases" on public.phases for all using (public.is_admin());

create policy "Public read categories" on public.categories for select using (true);
create policy "Admin manage categories" on public.categories for all using (public.is_admin());

create policy "Public read subcategories" on public.subcategories for select using (true);
create policy "Admin manage subcategories" on public.subcategories for all using (public.is_admin());

create policy "Public read published problems" on public.problems for select using (is_published = true or public.is_admin());
create policy "Admin manage problems" on public.problems for all using (public.is_admin());

create policy "Admin manage import batches" on public.import_batches for all using (public.is_admin());
create policy "Admin manage import errors" on public.import_errors for all using (public.is_admin());

-- Strictly isolated personal tracking
create policy "Users manage own profile" on public.profiles for all using (auth.uid() = id);
create policy "Admin read profiles" on public.profiles for select using (public.is_admin());

create policy "Users read own roles" on public.user_roles for select using (auth.uid() = user_id or public.is_admin());
create policy "Admin manage roles" on public.user_roles for all using (public.is_admin());

create policy "Users manage own progress" on public.user_progress for all using (auth.uid() = user_id);
create policy "Users manage own notes" on public.user_notes for all using (auth.uid() = user_id);
create policy "Users manage own bookmarks" on public.bookmarks for all using (auth.uid() = user_id);
create policy "Users manage own custom lists" on public.custom_lists for all using (auth.uid() = user_id);
create policy "Users manage own list items" on public.custom_list_problems for all using (
  exists (select 1 from public.custom_lists l where l.id = list_id and l.user_id = auth.uid())
);
create policy "Users manage own activity" on public.daily_activity for all using (auth.uid() = user_id);
create policy "Users manage own goals" on public.user_goals for all using (auth.uid() = user_id);
create policy "Users manage own roadmap progress" on public.roadmap_progress for all using (auth.uid() = user_id);

-- Published learning resources
create policy "Public read subjects" on public.subjects for select using (is_published = true or public.is_admin());
create policy "Admin manage subjects" on public.subjects for all using (public.is_admin());

create policy "Public read topics" on public.topics for select using (true);
create policy "Admin manage topics" on public.topics for all using (public.is_admin());

create policy "Public read published tutorials" on public.tutorials for select using (is_published = true or public.is_admin());
create policy "Admin manage tutorials" on public.tutorials for all using (public.is_admin());

create policy "Public read published resources" on public.resources for select using (is_published = true or public.is_admin());
create policy "Admin manage resources" on public.resources for all using (public.is_admin());

create policy "Public read published interview questions" on public.interview_questions for select using (is_published = true or public.is_admin());
create policy "Admin manage interview questions" on public.interview_questions for all using (public.is_admin());

create policy "Public read companies" on public.companies for select using (is_published = true or public.is_admin());
create policy "Admin manage companies" on public.companies for all using (public.is_admin());

create policy "Public read approved experiences" on public.interview_experiences for select using (status = 'approved' or auth.uid() = user_id or public.is_admin());
create policy "Users submit experiences" on public.interview_experiences for insert with check (auth.uid() = user_id);
create policy "Admin manage experiences" on public.interview_experiences for update using (public.is_admin());

create policy "Public read roadmaps" on public.roadmaps for select using (is_published = true or public.is_admin());
create policy "Admin manage roadmaps" on public.roadmaps for all using (public.is_admin());

create policy "Public read roadmap steps" on public.roadmap_steps for select using (true);
create policy "Admin manage roadmap steps" on public.roadmap_steps for all using (public.is_admin());

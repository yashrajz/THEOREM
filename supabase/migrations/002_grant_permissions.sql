-- THEOREM — Grant PostgreSQL table privileges for Supabase anon & authenticated roles
-- Run this ONCE in the Supabase SQL Editor.
-- Note: Row Level Security (RLS) remains enabled and strictly enforces per-user isolation & admin-only writes.

GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Public catalog read access (anon + authenticated)
GRANT SELECT ON TABLE
  public.phases,
  public.categories,
  public.subcategories,
  public.problems,
  public.subjects,
  public.topics,
  public.tutorials,
  public.resources,
  public.interview_questions,
  public.companies,
  public.interview_experiences,
  public.roadmaps,
  public.roadmap_steps
TO anon, authenticated;

-- Authenticated users: full CRUD on their own private tracking (RLS restricts to auth.uid())
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.profiles,
  public.user_progress,
  public.user_notes,
  public.bookmarks,
  public.custom_lists,
  public.custom_list_problems,
  public.daily_activity,
  public.user_goals,
  public.roadmap_progress
TO authenticated;

-- Authenticated users: read their own role & submit interview experiences
GRANT SELECT ON TABLE public.user_roles TO authenticated;
GRANT INSERT ON TABLE public.interview_experiences TO authenticated;

-- Admin-managed tables (RLS public.is_admin() enforces admin-only mutations)
GRANT INSERT, UPDATE, DELETE ON TABLE
  public.phases,
  public.categories,
  public.subcategories,
  public.problems,
  public.subjects,
  public.topics,
  public.tutorials,
  public.resources,
  public.interview_questions,
  public.companies,
  public.roadmaps,
  public.roadmap_steps
TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.import_batches,
  public.import_errors,
  public.user_roles
TO authenticated;

GRANT UPDATE ON TABLE public.interview_experiences TO authenticated;

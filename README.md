# THEOREM — CSE Engineering Resources & Productivity Platform

**One platform. Everything an engineer needs to learn, practice and progress.**

Built with Next.js App Router, TypeScript, Tailwind CSS v4, Motion for React, Recharts, SheetJS (`xlsx`), Zod, and Supabase (PostgreSQL + Auth + Row Level Security + Storage).

## What's Included

- **High-Contrast Monochrome Editorial Design**: Alternating pure white and obsidian black sections, tight-tracked display typography, tabular numerals, scroll-linked word reveals, animated counters, and giant cropped brand wordmark inspired directly by `Reference Video.mp4`.
- **DSA Master Sheet (502 Real Problems)**: Extracted directly from `DSA_Master_Sheet.xlsx` with all **9 course phases**, **23 main-sheet topics** (plus Topic Summary discrepancy audit), **5-level star difficulty** (`★☆☆☆☆`–`★★★★★`), **492 verified hyperlink targets**, and **10 flagged missing links** (zero fabricated URLs).
- **Private Problem Notes Drawer**: Structured fields for Approach, Logic, Time Complexity, Space Complexity, Mistakes, and Markdown Notes — strictly isolated per authenticated user.
- **Core CS Learning Library (`/learn`)**: Structured hubs for DBMS, Operating Systems, Computer Networks, OOPS, Computer Architecture, Software Engineering, SQL, and Compiler Design.
- **Interview Preparation (`/interview-preparation`)**: Company-wise tracks (Accenture, Cognizant, TCS, Infosys, Wipro, LTIMindtree, Capgemini, Deloitte), technical Q&A accordions, and HR/behavioral frameworks.
- **Learning Roadmaps (`/roadmaps`)**: Ordered tracks for DSA, Full Stack, Backend, AI/ML, Data Science, Cybersecurity, and Cloud Computing.
- **User Dashboard (`/dashboard`)**: Real dataset analytics with 5-level difficulty distribution, phase coverage, and highest-volume topics.
- **Admin Panel & Reusable Excel Importer (`/admin`, `/admin/import`)**: Full workbook audit report, drag-and-drop SheetJS importer that handles merged cells and real hyperlink targets, inline record editing, missing-link filtering, and duplicate detection.
- **PostgreSQL Schema + RLS (`supabase/migrations/001_initial_schema.sql`)**: Full schema covering users, roles, DSA catalog, import pipeline, private progress/notes/bookmarks/lists/goals, learning library, interviews, and roadmaps with strict Row Level Security.

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Connecting Supabase

1. Create a Supabase project and copy your **Project URL** and **Anon Key** into `.env.local` (matching `.env.example`).
2. Run `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor.
3. Promote your admin account by running:
   ```sql
   insert into public.user_roles (user_id, role)
   select id, 'admin' from auth.users where email = 'you@example.com'
   on conflict do nothing;
   ```

Then run `002` to `005` from `supabase/migrations/`, followed by `supabase/seed_dsa.sql`, in the SQL Editor.

## Deployment (Vercel)

1. Push the repository to GitHub and import it into Vercel.
2. Add the environment variables from `.env.example` in Vercel Project Settings.
3. Deploy — Next.js App Router builds cleanly with static + dynamic routes.

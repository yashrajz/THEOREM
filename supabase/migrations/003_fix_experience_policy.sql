drop policy if exists "Users submit experiences" on public.interview_experiences;
create policy "Users submit experiences" on public.interview_experiences
  for insert with check (auth.uid() = user_id and status = 'pending');

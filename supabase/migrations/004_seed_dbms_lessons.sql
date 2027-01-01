insert into public.subjects (slug, title) values ('dbms', 'Database Management Systems') on conflict (slug) do nothing;

insert into public.topics (subject_id, slug, title)
select id, 'acid-properties', 'ACID Properties & Transactions' from public.subjects where slug = 'dbms'
on conflict (subject_id, slug) do nothing;
insert into public.tutorials (subject_id, topic_id, slug, title, content_markdown, is_published)
select subject_id, id, 'dbms-acid-properties', title, 'A transaction is a group of operations treated as one unit of work.

## ACID
- **Atomicity:** all operations happen, or none do.
- **Consistency:** the database moves from one valid state to another.
- **Isolation:** concurrent transactions do not expose each other''s unfinished work, to the degree set by the isolation level.
- **Durability:** committed changes survive a crash.

## States
Active, partially committed, committed, failed, aborted.

## Example
A bank transfer debits one account and credits another. If the credit fails, the debit is rolled back.', true from public.topics
where slug = 'acid-properties' and subject_id = (select id from public.subjects where slug = 'dbms')
on conflict (slug) do nothing;

insert into public.topics (subject_id, slug, title)
select id, 'normalization', 'Normalization (1NF to BCNF)' from public.subjects where slug = 'dbms'
on conflict (subject_id, slug) do nothing;
insert into public.tutorials (subject_id, topic_id, slug, title, content_markdown, is_published)
select subject_id, id, 'dbms-normalization', title, 'Normalization reduces redundancy and the insert, update and delete anomalies it causes.

## Normal forms
- **1NF:** every column holds atomic values.
- **2NF:** 1NF, and no non-prime attribute depends on only part of a candidate key.
- **3NF:** for every non-trivial X → A, X is a superkey or A is part of a candidate key.
- **BCNF:** for every non-trivial X → A, X is a superkey.

## Decomposition
It should be lossless. BCNF cannot always preserve every dependency, while 3NF can.', true from public.topics
where slug = 'normalization' and subject_id = (select id from public.subjects where slug = 'dbms')
on conflict (slug) do nothing;

insert into public.topics (subject_id, slug, title)
select id, 'indexing', 'Indexing & B+ Trees' from public.subjects where slug = 'dbms'
on conflict (subject_id, slug) do nothing;
insert into public.tutorials (subject_id, topic_id, slug, title, content_markdown, is_published)
select subject_id, id, 'dbms-indexing', title, 'An index speeds up reads at the cost of extra storage and slower writes.

## Types
- **Clustered:** table rows are stored in index order, so there is at most one.
- **Non-clustered:** a separate structure that points to rows.
- **Hash:** fast for equality, not useful for ranges.

## B+ trees
Data entries sit in the leaves and the leaves are linked. Search is O(log n), and range scans follow the leaf links.', true from public.topics
where slug = 'indexing' and subject_id = (select id from public.subjects where slug = 'dbms')
on conflict (slug) do nothing;

insert into public.topics (subject_id, slug, title)
select id, 'concurrency-control', 'Concurrency & Deadlocks' from public.subjects where slug = 'dbms'
on conflict (subject_id, slug) do nothing;
insert into public.tutorials (subject_id, topic_id, slug, title, content_markdown, is_published)
select subject_id, id, 'dbms-concurrency-control', title, 'Concurrency control keeps simultaneous transactions correct.

## Two-phase locking
Locks are acquired in a growing phase and released in a shrinking phase. This gives conflict serializability, but deadlocks are still possible.

## SQL isolation levels
- **Read uncommitted:** allows dirty reads.
- **Read committed:** prevents dirty reads.
- **Repeatable read:** also prevents non-repeatable reads.
- **Serializable:** also prevents phantoms.

## Deadlocks
Detect them with a wait-for graph, or prevent them with wait-die, wound-wait or a fixed lock order.', true from public.topics
where slug = 'concurrency-control' and subject_id = (select id from public.subjects where slug = 'dbms')
on conflict (slug) do nothing;

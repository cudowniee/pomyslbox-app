
-- schema + rls + functions
create extension if not exists pgcrypto;
create type idea_status as enum ('new','review','planned','in_progress','done','rejected');

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  logo_url text,
  theme_color text,
  visibility text not null default 'public' check (visibility in ('public','private')),
  owner_user_id uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.company_members (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid not null,
  role text not null check (role in ('owner','admin','moderator','member')),
  invited_email text,
  invited_at timestamptz,
  joined_at timestamptz default now(),
  unique (company_id, user_id)
);

create table if not exists public.ideas (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  title text not null,
  content text,
  status idea_status not null default 'new',
  author_user_id uuid not null,
  votes_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.idea_votes (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null references public.ideas(id) on delete cascade,
  user_id uuid not null,
  created_at timestamptz not null default now(),
  unique (idea_id, user_id)
);

create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  name text not null,
  slug text not null,
  unique(company_id, slug)
);

create table if not exists public.idea_tags (
  idea_id uuid not null references public.ideas(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (idea_id, tag_id)
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

drop trigger if exists trg_companies_updated on public.companies;
create trigger trg_companies_updated before update on public.companies for each row execute function public.set_updated_at();

drop trigger if exists trg_ideas_updated on public.ideas;
create trigger trg_ideas_updated before update on public.ideas for each row execute function public.set_updated_at();

alter table public.companies enable row level security;
alter table public.company_members enable row level security;
alter table public.ideas enable row level security;
alter table public.idea_votes enable row level security;
alter table public.tags enable row level security;
alter table public.idea_tags enable row level security;

create policy companies_select_public_or_member on public.companies for select using (
  visibility = 'public' or exists (select 1 from public.company_members m where m.company_id = companies.id and m.user_id = auth.uid())
);
create policy companies_ins_srv on public.companies for insert with check (true);
create policy companies_upd_srv on public.companies for update using (true) with check (true);

create policy members_select on public.company_members for select using (
  user_id = auth.uid() or exists (select 1 from public.company_members m2 where m2.company_id = company_members.company_id and m2.user_id = auth.uid())
);
create policy members_ins_srv on public.company_members for insert with check (true);
create policy members_upd_srv on public.company_members for update using (true) with check (true);

create policy ideas_select_public_or_member on public.ideas for select using (
  exists (select 1 from public.companies c where c.id = ideas.company_id and (c.visibility = 'public'
      or exists (select 1 from public.company_members m where m.company_id=c.id and m.user_id=auth.uid())))
);
create policy ideas_insert_member on public.ideas for insert with check (
  exists (select 1 from public.company_members m where m.company_id = ideas.company_id and m.user_id = auth.uid())
);
create policy ideas_update_author_or_staff on public.ideas for update using (
  author_user_id = auth.uid() or exists (select 1 from public.company_members m where m.company_id = ideas.company_id and m.user_id = auth.uid() and m.role in ('owner','admin','moderator'))
);

create policy votes_select on public.idea_votes for select using (true);
create policy votes_ins on public.idea_votes for insert with check (auth.uid() = user_id);
create policy votes_del on public.idea_votes for delete using (auth.uid() = user_id);

create policy tags_select_public_or_member on public.tags for select using (
  exists (select 1 from public.companies c where c.id = tags.company_id and (c.visibility='public'
    or exists (select 1 from public.company_members m where m.company_id=c.id and m.user_id=auth.uid())))
);
create policy tags_ins_srv on public.tags for insert with check (true);
create policy tags_upd_srv on public.tags for update using (true) with check (true);

create policy idea_tags_select on public.idea_tags for select using (true);
create policy idea_tags_ins_srv on public.idea_tags for insert with check (true);
create policy idea_tags_del_srv on public.idea_tags for delete using (true);

create or replace function public.increment_votes(p_idea_id uuid) returns void language sql as $$
  update public.ideas set votes_count = votes_count + 1 where id = p_idea_id;
$$;
create or replace function public.decrement_votes(p_idea_id uuid) returns void language sql as $$
  update public.ideas set votes_count = greatest(votes_count - 1, 0) where id = p_idea_id;
$$;

create extension if not exists pgcrypto;

create table public.organizations (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 slug text unique not null,
 created_at timestamptz not null default now()
);
create table public.members (
 id uuid primary key references auth.users(id) on delete cascade,
 organization_id uuid not null references public.organizations(id) on delete cascade,
 full_name text,
 role text not null default 'researcher' check(role in ('owner','admin','researcher','annotator','viewer')),
 created_at timestamptz not null default now(),
 unique(id, organization_id)
);
create table public.research_projects (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 name text not null,
 description text,
 research_focus text not null default 'sentiment_analysis',
 status text not null default 'active' check(status in ('draft','active','archived')),
 created_by uuid references auth.users(id),
 created_at timestamptz not null default now()
);
create table public.research_questions (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.research_projects(id) on delete cascade,
 question text not null,
 created_at timestamptz not null default now()
);
create table public.platform_connections (
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references public.organizations(id) on delete cascade,
 platform text not null check(platform in ('threads','instagram','x')),
 connection_label text,
 status text not null default 'not_configured',
 credential_ref text,
 scopes text[] not null default '{}',
 last_validated_at timestamptz,
 created_at timestamptz not null default now()
);
create table public.search_queries (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.research_projects(id) on delete cascade,
 platform text not null check(platform in ('threads','instagram','x')),
 query_text text not null,
 query_type text not null default 'keyword',
 language text,
 is_active boolean not null default true,
 created_at timestamptz not null default now()
);
create table public.collection_jobs (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.research_projects(id) on delete cascade,
 query_id uuid references public.search_queries(id) on delete set null,
 platform text not null check(platform in ('threads','instagram','x')),
 status text not null default 'pending',
 scheduled_at timestamptz,
 started_at timestamptz,
 finished_at timestamptz,
 records_collected bigint not null default 0,
 estimated_cost numeric(14,4),
 error_message text,
 created_at timestamptz not null default now()
);
create table public.collection_logs (
 id bigint generated always as identity primary key,
 job_id uuid not null references public.collection_jobs(id) on delete cascade,
 level text not null default 'info',
 event_type text not null,
 message text,
 details jsonb not null default '{}',
 created_at timestamptz not null default now()
);

-- Canonical registry is shared by provider identity; access is always mediated by project_posts.
create table public.social_posts (
 id uuid primary key default gen_random_uuid(),
 platform text not null check(platform in ('threads','instagram','x')),
 platform_post_id text not null,
 content_text text,
 content_url text,
 published_at timestamptz,
 first_collected_at timestamptz not null default now(),
 language text,
 media_type text,
 content_hash text,
 metadata jsonb not null default '{}',
 retention_until timestamptz,
 unique(platform, platform_post_id)
);
create table public.project_posts (
 project_id uuid not null references public.research_projects(id) on delete cascade,
 post_id uuid not null references public.social_posts(id) on delete cascade,
 collection_job_id uuid references public.collection_jobs(id) on delete set null,
 collection_method text,
 collected_at timestamptz not null default now(),
 primary key(project_id, post_id)
);
create table public.post_metrics (
 id bigint generated always as identity primary key,
 post_id uuid not null references public.social_posts(id) on delete cascade,
 likes bigint, comments bigint, shares bigint, views bigint,
 captured_at timestamptz not null default now()
);
create table public.dataset_versions (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.research_projects(id) on delete cascade,
 version_label text not null,
 description text,
 criteria jsonb not null default '{}',
 record_count bigint not null default 0,
 created_by uuid references auth.users(id),
 created_at timestamptz not null default now(),
 unique(project_id, version_label)
);
create table public.analysis_runs (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.research_projects(id) on delete cascade,
 dataset_version_id uuid references public.dataset_versions(id) on delete set null,
 model_name text not null,
 model_version text,
 parameters jsonb not null default '{}',
 status text not null default 'pending',
 started_at timestamptz, completed_at timestamptz,
 created_at timestamptz not null default now()
);
create table public.sentiment_results (
 id uuid primary key default gen_random_uuid(),
 post_id uuid not null references public.social_posts(id) on delete cascade,
 analysis_run_id uuid not null references public.analysis_runs(id) on delete cascade,
 sentiment text not null check(sentiment in ('positive','negative','neutral','mixed','uncertain')),
 confidence numeric(6,5) check(confidence between 0 and 1),
 probabilities jsonb not null default '{}',
 created_at timestamptz not null default now(),
 unique(post_id, analysis_run_id)
);
create table public.annotations (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null,
 post_id uuid not null references public.social_posts(id) on delete cascade,
 annotator_id uuid not null references auth.users(id),
 sentiment_label text not null check(sentiment_label in ('positive','negative','neutral','mixed','uncertain')),
 notes text,
 created_at timestamptz not null default now(),
 foreign key(project_id,post_id) references public.project_posts(project_id,post_id) on delete cascade
);
create table public.research_reports (
 id uuid primary key default gen_random_uuid(),
 project_id uuid not null references public.research_projects(id) on delete cascade,
 title text not null,
 storage_path text,
 report_metadata jsonb not null default '{}',
 created_by uuid references auth.users(id),
 created_at timestamptz not null default now()
);
create table public.audit_logs (
 id bigint generated always as identity primary key,
 organization_id uuid references public.organizations(id) on delete set null,
 actor_id uuid references auth.users(id) on delete set null,
 action text not null,
 resource_type text,
 resource_id text,
 details jsonb not null default '{}',
 created_at timestamptz not null default now()
);

create index idx_projects_org on public.research_projects(organization_id,created_at desc);
create index idx_queries_project on public.search_queries(project_id,is_active);
create index idx_jobs_project_status on public.collection_jobs(project_id,status,created_at desc);
create index idx_posts_platform_date on public.social_posts(platform,published_at desc);
create index idx_posts_published on public.social_posts(published_at desc);
create index idx_posts_hash on public.social_posts(content_hash);
create index idx_project_posts_project on public.project_posts(project_id,collected_at desc);
create index idx_metrics_post_time on public.post_metrics(post_id,captured_at desc);
create index idx_runs_project on public.analysis_runs(project_id,created_at desc);
create index idx_sentiment_run_label on public.sentiment_results(analysis_run_id,sentiment);

create or replace function public.is_org_member(target_org uuid)
returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.members m where m.id=auth.uid() and m.organization_id=target_org);
$$;
create or replace function public.has_project_access(target_project uuid)
returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.research_projects p join public.members m on m.organization_id=p.organization_id
 where p.id=target_project and m.id=auth.uid());
$$;

do $$
declare t text;
begin
 foreach t in array array['organizations','members','research_projects','research_questions','platform_connections','search_queries','collection_jobs','collection_logs','social_posts','project_posts','post_metrics','dataset_versions','analysis_runs','sentiment_results','annotations','research_reports','audit_logs']
 loop execute format('alter table public.%I enable row level security',t); end loop;
end $$;

create policy "org members read organizations" on public.organizations for select using(public.is_org_member(id));
create policy "org members read members" on public.members for select using(public.is_org_member(organization_id));
create policy "org members read projects" on public.research_projects for select using(public.is_org_member(organization_id));
create policy "project members read questions" on public.research_questions for select using(public.has_project_access(project_id));
create policy "org members read connections" on public.platform_connections for select using(public.is_org_member(organization_id));
create policy "project members read queries" on public.search_queries for select using(public.has_project_access(project_id));
create policy "project members read jobs" on public.collection_jobs for select using(public.has_project_access(project_id));
create policy "project members read logs" on public.collection_logs for select using(exists(select 1 from public.collection_jobs j where j.id=job_id and public.has_project_access(j.project_id)));
create policy "project members read posts" on public.social_posts for select using(exists(select 1 from public.project_posts pp where pp.post_id=id and public.has_project_access(pp.project_id)));
create policy "project members read project links" on public.project_posts for select using(public.has_project_access(project_id));
create policy "project members read metrics" on public.post_metrics for select using(exists(select 1 from public.project_posts pp where pp.post_id=post_id and public.has_project_access(pp.project_id)));
create policy "project members read dataset versions" on public.dataset_versions for select using(public.has_project_access(project_id));
create policy "project members read runs" on public.analysis_runs for select using(public.has_project_access(project_id));
create policy "project members read sentiment" on public.sentiment_results for select using(exists(select 1 from public.analysis_runs r where r.id=analysis_run_id and public.has_project_access(r.project_id)));
create policy "project members read annotations" on public.annotations for select using(public.has_project_access(project_id));
create policy "project members read reports" on public.research_reports for select using(public.has_project_access(project_id));
create policy "org members read audit" on public.audit_logs for select using(organization_id is not null and public.is_org_member(organization_id));

-- Browser writes are intentionally restricted in this baseline. Add role- and workflow-specific
-- INSERT/UPDATE/DELETE policies after implementing invitation and project ownership flows.

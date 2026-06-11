-- AI Reel Automation Platform
-- Supabase/PostgreSQL schema for persistent project-based reel generation.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'asset_kind') then
    create type public.asset_kind as enum (
      'image',
      'video',
      'audio',
      'document',
      'font',
      'logo',
      'other'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'asset_source_type') then
    create type public.asset_source_type as enum (
      'upload',
      'generated',
      'imported',
      'external_link'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'asset_processing_status') then
    create type public.asset_processing_status as enum (
      'pending',
      'processing',
      'ready',
      'failed',
      'archived'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'script_status') then
    create type public.script_status as enum (
      'draft',
      'approved',
      'rejected',
      'used'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'reel_status') then
    create type public.reel_status as enum (
      'draft',
      'queued',
      'rendering',
      'completed',
      'failed'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'render_job_status') then
    create type public.render_job_status as enum (
      'queued',
      'processing',
      'completed',
      'failed',
      'canceled'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'memory_entry_type') then
    create type public.memory_entry_type as enum (
      'brand_tone',
      'hook_preference',
      'cta_preference',
      'editing_preference',
      'template_preference',
      'asset_pattern',
      'performance_insight',
      'general'
    );
  end if;
end
$$;

create table if not exists public.users (
  id uuid primary key,
  email text unique,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  slug text unique,
  description text,
  niche text,
  category text,
  target_audience text,
  brand_tone text,
  cta_preferences jsonb not null default '[]'::jsonb,
  primary_goal text,
  is_archived boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.project_settings (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null unique references public.projects(id) on delete cascade,
  default_language text not null default 'en',
  output_aspect_ratio text not null default '9:16',
  subtitle_style jsonb not null default '{}'::jsonb,
  editing_preferences jsonb not null default '{}'::jsonb,
  creator_preferences jsonb not null default '{}'::jsonb,
  music_preferences jsonb not null default '{}'::jsonb,
  posting_preferences jsonb not null default '{}'::jsonb,
  automation_level text not null default 'assisted',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.asset_categories (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  parent_category_id uuid references public.asset_categories(id) on delete set null,
  name text not null,
  slug text not null,
  description text,
  system_key text,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (project_id, slug)
);

create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  category_id uuid references public.asset_categories(id) on delete set null,
  uploaded_by uuid references public.users(id) on delete set null,
  name text not null,
  storage_path text not null,
  public_url text,
  kind public.asset_kind not null default 'other',
  mime_type text,
  source_type public.asset_source_type not null default 'upload',
  processing_status public.asset_processing_status not null default 'pending',
  duration_ms integer,
  width integer,
  height integer,
  file_size_bytes bigint,
  transcript text,
  ocr_text text,
  metadata jsonb not null default '{}'::jsonb,
  ai_tags jsonb not null default '[]'::jsonb,
  manual_tags jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.brand_profiles (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null unique references public.projects(id) on delete cascade,
  logo_asset_id uuid references public.assets(id) on delete set null,
  color_palette jsonb not null default '[]'::jsonb,
  font_assets jsonb not null default '[]'::jsonb,
  brand_keywords jsonb not null default '[]'::jsonb,
  voice_description text,
  banned_terms jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.project_angles (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  description text,
  priority smallint not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (project_id, name)
);

create table if not exists public.hooks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  angle_id uuid references public.project_angles(id) on delete set null,
  content text not null,
  score numeric(5,2),
  source text not null default 'ai',
  status text not null default 'generated',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.generated_scripts (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  angle_id uuid references public.project_angles(id) on delete set null,
  hook_id uuid references public.hooks(id) on delete set null,
  title text,
  script_text text not null,
  cta_text text,
  status public.script_status not null default 'draft',
  source_prompt jsonb not null default '{}'::jsonb,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  key text not null,
  name text not null,
  description text,
  version integer not null default 1,
  is_system boolean not null default false,
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (project_id, key, version)
);

create table if not exists public.reels (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  template_id uuid references public.templates(id) on delete set null,
  script_id uuid references public.generated_scripts(id) on delete set null,
  title text,
  status public.reel_status not null default 'draft',
  output_url text,
  output_duration_ms integer,
  render_metadata jsonb not null default '{}'::jsonb,
  analytics jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.reel_assets (
  id uuid primary key default gen_random_uuid(),
  reel_id uuid not null references public.reels(id) on delete cascade,
  asset_id uuid not null references public.assets(id) on delete cascade,
  role text not null,
  sequence_order integer not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  unique (reel_id, asset_id, role)
);

create table if not exists public.ai_memory (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  memory_type public.memory_entry_type not null,
  key text not null,
  value jsonb not null default '{}'::jsonb,
  confidence numeric(5,2),
  source_ref_type text,
  source_ref_id uuid,
  last_used_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (project_id, memory_type, key)
);

create table if not exists public.render_jobs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  reel_id uuid not null references public.reels(id) on delete cascade,
  template_id uuid references public.templates(id) on delete set null,
  status public.render_job_status not null default 'queued',
  provider text,
  provider_job_id text,
  input_payload jsonb not null default '{}'::jsonb,
  output_payload jsonb not null default '{}'::jsonb,
  error_message text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_projects_owner_id on public.projects(owner_id);
create index if not exists idx_assets_project_id on public.assets(project_id);
create index if not exists idx_assets_category_id on public.assets(category_id);
create index if not exists idx_assets_processing_status on public.assets(processing_status);
create index if not exists idx_hooks_project_id on public.hooks(project_id);
create index if not exists idx_generated_scripts_project_id on public.generated_scripts(project_id);
create index if not exists idx_reels_project_id on public.reels(project_id);
create index if not exists idx_reels_status on public.reels(status);
create index if not exists idx_ai_memory_project_id on public.ai_memory(project_id);
create index if not exists idx_render_jobs_project_id on public.render_jobs(project_id);
create index if not exists idx_render_jobs_status on public.render_jobs(status);

drop trigger if exists set_users_updated_at on public.users;
create trigger set_users_updated_at
before update on public.users
for each row execute function public.set_updated_at();

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

drop trigger if exists set_project_settings_updated_at on public.project_settings;
create trigger set_project_settings_updated_at
before update on public.project_settings
for each row execute function public.set_updated_at();

drop trigger if exists set_asset_categories_updated_at on public.asset_categories;
create trigger set_asset_categories_updated_at
before update on public.asset_categories
for each row execute function public.set_updated_at();

drop trigger if exists set_assets_updated_at on public.assets;
create trigger set_assets_updated_at
before update on public.assets
for each row execute function public.set_updated_at();

drop trigger if exists set_brand_profiles_updated_at on public.brand_profiles;
create trigger set_brand_profiles_updated_at
before update on public.brand_profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_project_angles_updated_at on public.project_angles;
create trigger set_project_angles_updated_at
before update on public.project_angles
for each row execute function public.set_updated_at();

drop trigger if exists set_hooks_updated_at on public.hooks;
create trigger set_hooks_updated_at
before update on public.hooks
for each row execute function public.set_updated_at();

drop trigger if exists set_generated_scripts_updated_at on public.generated_scripts;
create trigger set_generated_scripts_updated_at
before update on public.generated_scripts
for each row execute function public.set_updated_at();

drop trigger if exists set_templates_updated_at on public.templates;
create trigger set_templates_updated_at
before update on public.templates
for each row execute function public.set_updated_at();

drop trigger if exists set_reels_updated_at on public.reels;
create trigger set_reels_updated_at
before update on public.reels
for each row execute function public.set_updated_at();

drop trigger if exists set_ai_memory_updated_at on public.ai_memory;
create trigger set_ai_memory_updated_at
before update on public.ai_memory
for each row execute function public.set_updated_at();

drop trigger if exists set_render_jobs_updated_at on public.render_jobs;
create trigger set_render_jobs_updated_at
before update on public.render_jobs
for each row execute function public.set_updated_at();

alter table public.users enable row level security;
alter table public.projects enable row level security;
alter table public.project_settings enable row level security;
alter table public.asset_categories enable row level security;
alter table public.assets enable row level security;
alter table public.brand_profiles enable row level security;
alter table public.project_angles enable row level security;
alter table public.hooks enable row level security;
alter table public.generated_scripts enable row level security;
alter table public.templates enable row level security;
alter table public.reels enable row level security;
alter table public.reel_assets enable row level security;
alter table public.ai_memory enable row level security;
alter table public.render_jobs enable row level security;

drop policy if exists "users_manage_own_profile" on public.users;
create policy "users_manage_own_profile"
on public.users
for all
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "project_owners_access_projects" on public.projects;
create policy "project_owners_access_projects"
on public.projects
for all
using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

drop policy if exists "project_owners_access_project_settings" on public.project_settings;
create policy "project_owners_access_project_settings"
on public.project_settings
for all
using (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
);

drop policy if exists "project_owners_access_asset_categories" on public.asset_categories;
create policy "project_owners_access_asset_categories"
on public.asset_categories
for all
using (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
);

drop policy if exists "project_owners_access_assets" on public.assets;
create policy "project_owners_access_assets"
on public.assets
for all
using (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
);

drop policy if exists "project_owners_access_brand_profiles" on public.brand_profiles;
create policy "project_owners_access_brand_profiles"
on public.brand_profiles
for all
using (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
);

drop policy if exists "project_owners_access_project_angles" on public.project_angles;
create policy "project_owners_access_project_angles"
on public.project_angles
for all
using (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
);

drop policy if exists "project_owners_access_hooks" on public.hooks;
create policy "project_owners_access_hooks"
on public.hooks
for all
using (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
);

drop policy if exists "project_owners_access_generated_scripts" on public.generated_scripts;
create policy "project_owners_access_generated_scripts"
on public.generated_scripts
for all
using (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
);

drop policy if exists "project_owners_access_templates" on public.templates;
create policy "project_owners_access_templates"
on public.templates
for all
using (
  project_id is null
  or exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
)
with check (
  project_id is null
  or exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
);

drop policy if exists "project_owners_access_reels" on public.reels;
create policy "project_owners_access_reels"
on public.reels
for all
using (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
);

drop policy if exists "project_owners_access_reel_assets" on public.reel_assets;
create policy "project_owners_access_reel_assets"
on public.reel_assets
for all
using (
  exists (
    select 1
    from public.reels r
    join public.projects p on p.id = r.project_id
    where r.id = reel_id
      and p.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.reels r
    join public.projects p on p.id = r.project_id
    where r.id = reel_id
      and p.owner_id = auth.uid()
  )
);

drop policy if exists "project_owners_access_ai_memory" on public.ai_memory;
create policy "project_owners_access_ai_memory"
on public.ai_memory
for all
using (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
);

drop policy if exists "project_owners_access_render_jobs" on public.render_jobs;
create policy "project_owners_access_render_jobs"
on public.render_jobs
for all
using (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.projects p
    where p.id = project_id
      and p.owner_id = auth.uid()
  )
);

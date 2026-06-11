# Production Architecture Plan

## Goal

Design the platform as a scalable AI-powered content operating system, not a one-off video editor.

This plan defines:

- database architecture
- backend modules
- API routes
- AI pipeline
- rendering pipeline
- frontend structure
- service boundaries
- staged implementation strategy

Implementation should follow this plan before feature coding expands.

## Architecture Principles

- modular services with explicit responsibilities
- asynchronous processing for heavy workloads
- reusable AI stages and templates
- project-centric data ownership
- long-term AI memory per project
- replaceable infrastructure components
- MVP-first delivery without locking the system into a narrow design

## High-Level Service Layout

Recommended repository or deployment boundaries:

- `/frontend`
- `/backend-api`
- `/ai-engine`
- `/video-engine`
- `/template-engine`
- `/render-worker`
- `/storage-service`
- `/shared`

For MVP, these can start inside a monorepo and deploy as fewer runtime services. The interfaces should still be separated from day one.

## Service Responsibilities

### `/frontend`

Responsibilities:

- authentication flows
- project dashboard
- media library UI
- hooks and scripts UI
- reel generation workflow
- render history and status
- project settings and branding

Constraints:

- never run heavy rendering or AI orchestration in the browser
- interact only through typed API contracts

### `/backend-api`

Responsibilities:

- authenticated API surface
- project CRUD
- asset registration and upload orchestration
- job creation
- template selection
- read models for dashboard screens
- permissions and tenancy boundaries

Constraints:

- should remain request/response oriented
- should enqueue long-running work instead of executing it inline

### `/ai-engine`

Responsibilities:

- hook generation
- script generation
- scene planning
- caption generation
- CTA generation
- reel optimization
- memory read and memory write logic

Constraints:

- pipeline stage interfaces must be independently replaceable
- stage outputs must be persisted for observability and replay

### `/template-engine`

Responsibilities:

- template definitions
- slot schemas
- scene composition rules
- branding injection
- timing defaults
- subtitle animation rules

Constraints:

- template logic should be data-driven where possible
- templates should be versioned

### `/video-engine`

Responsibilities:

- convert structured reel plans into renderable compositions
- manage Remotion composition definitions
- prepare FFmpeg post-processing steps
- audio normalization and export settings

Constraints:

- must accept deterministic render input
- should not own business workflow decisions

### `/render-worker`

Responsibilities:

- consume render jobs from queue
- fetch render inputs
- invoke AI pipeline where required
- invoke video engine
- persist artifacts
- update job and reel status
- emit notifications

Constraints:

- horizontally scalable
- idempotent job execution

### `/storage-service`

Responsibilities:

- asset upload handling
- file path conventions
- metadata persistence
- storage abstraction over Supabase storage
- generated output storage

Constraints:

- should support future migration to dedicated media storage or CDN-backed workflows

### `/shared`

Responsibilities:

- shared types
- schema definitions
- API contracts
- queue payload types
- enums
- validation schemas
- template and AI stage interfaces

## Deployment Philosophy

### MVP Deployment

Start with a monorepo and minimal runtime split:

- `frontend`: Next.js app
- `backend-api`: Next.js route handlers or separate API app
- `render-worker`: background worker
- `supabase`: auth, postgres, storage

The AI, template, and video engines can begin as internal modules but must remain isolated by interfaces.

### Scale-Up Path

When load increases:

- split `backend-api` into dedicated API service
- split `ai-engine` into separate worker service
- split `render-worker` into autoscaled rendering workers
- move queue and orchestration to dedicated infrastructure

## Data Architecture

## Core Entities

Already modeled in the current schema:

- users
- projects
- project_settings
- asset_categories
- assets
- brand_profiles
- project_angles
- hooks
- generated_scripts
- templates
- reels
- reel_assets
- ai_memory
- render_jobs

## Recommended Schema Extensions

Add these tables in the next schema iteration for stronger observability and pipeline control:

### `ai_pipeline_runs`

Tracks one full AI generation execution.

Suggested fields:

- `id`
- `project_id`
- `reel_id`
- `trigger_type`
- `status`
- `input_payload`
- `output_summary`
- `started_at`
- `completed_at`

### `ai_pipeline_stages`

Tracks each stage within one pipeline run.

Suggested fields:

- `id`
- `pipeline_run_id`
- `stage_name`
- `status`
- `model_name`
- `input_payload`
- `output_payload`
- `latency_ms`
- `error_message`

### `asset_embeddings`

Future-ready support for similarity search.

Suggested fields:

- `id`
- `asset_id`
- `embedding_type`
- `embedding_vector`
- `model_name`
- `created_at`

### `asset_analysis_jobs`

Tracks asset intelligence jobs separately from render jobs.

Suggested fields:

- `id`
- `asset_id`
- `job_type`
- `status`
- `result_payload`
- `error_message`

### `notifications`

Supports in-app render and generation updates.

Suggested fields:

- `id`
- `user_id`
- `project_id`
- `type`
- `title`
- `body`
- `read_at`

### `analytics_events`

Future support for reel performance and product analytics.

Suggested fields:

- `id`
- `project_id`
- `reel_id`
- `event_type`
- `source`
- `payload`
- `occurred_at`

## Storage Layout

Use project-scoped storage paths.

Suggested structure:

- `projects/{project_id}/assets/raw/...`
- `projects/{project_id}/assets/processed/...`
- `projects/{project_id}/branding/...`
- `projects/{project_id}/audio/...`
- `projects/{project_id}/renders/{reel_id}/final.mp4`
- `projects/{project_id}/renders/{reel_id}/preview.mp4`
- `projects/{project_id}/artifacts/{pipeline_run_id}/...`

## Backend Module Plan

Inside `/backend-api`, organize by domain:

- `auth`
- `projects`
- `project-settings`
- `assets`
- `brand-profiles`
- `angles`
- `hooks`
- `scripts`
- `templates`
- `reels`
- `render-jobs`
- `ai-memory`
- `notifications`
- `analytics`

Each module should contain:

- route handlers
- service layer
- repository layer
- validation schemas
- DTOs or serializers

## API Route Plan

Use versioned API routes such as `/api/v1/...`.

### Auth and User

- `GET /api/v1/me`
- `PATCH /api/v1/me`

### Projects

- `GET /api/v1/projects`
- `POST /api/v1/projects`
- `GET /api/v1/projects/:projectId`
- `PATCH /api/v1/projects/:projectId`
- `DELETE /api/v1/projects/:projectId`

### Project Settings

- `GET /api/v1/projects/:projectId/settings`
- `PATCH /api/v1/projects/:projectId/settings`

### Assets

- `GET /api/v1/projects/:projectId/assets`
- `POST /api/v1/projects/:projectId/assets/upload-url`
- `POST /api/v1/projects/:projectId/assets`
- `PATCH /api/v1/projects/:projectId/assets/:assetId`
- `DELETE /api/v1/projects/:projectId/assets/:assetId`

### Asset Categories

- `GET /api/v1/projects/:projectId/asset-categories`
- `POST /api/v1/projects/:projectId/asset-categories`
- `PATCH /api/v1/projects/:projectId/asset-categories/:categoryId`

### Hooks

- `GET /api/v1/projects/:projectId/hooks`
- `POST /api/v1/projects/:projectId/hooks/generate`
- `PATCH /api/v1/projects/:projectId/hooks/:hookId`

### Scripts

- `GET /api/v1/projects/:projectId/scripts`
- `POST /api/v1/projects/:projectId/scripts/generate`
- `PATCH /api/v1/projects/:projectId/scripts/:scriptId`

### Templates

- `GET /api/v1/templates`
- `GET /api/v1/templates/:templateId`

### Reels

- `GET /api/v1/projects/:projectId/reels`
- `POST /api/v1/projects/:projectId/reels/generate`
- `GET /api/v1/projects/:projectId/reels/:reelId`
- `PATCH /api/v1/projects/:projectId/reels/:reelId`

### Render Jobs

- `GET /api/v1/projects/:projectId/render-jobs`
- `GET /api/v1/projects/:projectId/render-jobs/:jobId`

### AI Memory

- `GET /api/v1/projects/:projectId/ai-memory`
- `POST /api/v1/projects/:projectId/ai-memory/rebuild`

### Notifications

- `GET /api/v1/notifications`
- `PATCH /api/v1/notifications/:notificationId`

## Asynchronous Job Architecture

Heavy work must be queue-backed.

Primary queue types:

- `asset-analysis`
- `hook-generation`
- `script-generation`
- `reel-generation`
- `render`
- `memory-update`
- `analytics-ingestion`

## Render Flow

The API should never block on render execution.

Flow:

1. User requests reel generation
2. API validates project, template, and inputs
3. API creates `reels` row in `draft` or `queued`
4. API creates `render_jobs` row with input payload
5. API enqueues `reel-generation` or `render` job
6. Worker consumes job
7. Worker runs AI pipeline stages
8. Worker builds structured reel plan
9. Worker invokes video engine
10. Worker stores MP4 and artifacts
11. Worker updates `reels` and `render_jobs`
12. Worker creates notification for user

## AI Pipeline Plan

Design the AI system as a multi-stage pipeline with explicit contracts.

### Stage 1: Context Loader

Inputs:

- project
- settings
- brand profile
- assets
- angles
- recent reels
- AI memory

Output:

- normalized project generation context

### Stage 2: Hook Generator

Responsibilities:

- generate viral hooks aligned to project angle and tone
- use past high-performing hooks when available

Output:

- hook candidates with scores and rationale

### Stage 3: Script Generator

Responsibilities:

- turn selected hook into a short-form script
- incorporate CTA style and audience fit

Output:

- scene-aware script draft

### Stage 4: Scene Planner

Responsibilities:

- break script into scenes
- map each scene to candidate assets
- choose screenshots, clips, B-roll, or branding elements

Output:

- structured scene plan

### Stage 5: Caption Generator

Responsibilities:

- generate subtitles
- define emphasis words
- generate overlay text where needed

Output:

- timed caption blocks

### Stage 6: CTA Generator

Responsibilities:

- create ending CTA and optional mid-video CTA
- adapt CTA to brand and goal

Output:

- CTA payload

### Stage 7: Reel Optimizer

Responsibilities:

- tighten pacing
- reduce dead scenes
- improve hook retention
- adjust scene timings for engagement

Output:

- optimized reel plan

### Stage 8: Memory Writer

Responsibilities:

- store useful outcomes
- update preferences and successful patterns
- record reusable generation insights

Output:

- updated AI memory entries

## AI Stage Interface

Each stage should accept:

- `context`
- `input`
- `config`

Each stage should return:

- `status`
- `output`
- `metrics`
- `artifacts`

This keeps stages replaceable and testable.

## Template Engine Plan

Templates should be programmable composition systems.

Each template should define:

- supported content types
- scene schema
- slot schema
- timing rules
- caption style
- transition rules
- branding injection points
- audio behavior
- fallback rules when assets are missing

Suggested template structure:

- `template.json`
- `slots.schema.json`
- `composition.ts`
- `rules.ts`
- `version.ts`

For MVP:

- implement one strong template such as `saas_promo`
- support dynamic text, dynamic screenshot or clip slots, captions, CTA, and brand colors

## Video Engine Plan

Use Remotion for composition and FFmpeg for post-processing.

### Remotion Responsibilities

- scene layout
- text animation
- caption animation
- transitions
- composition timing

### FFmpeg Responsibilities

- audio normalization
- background music mixing
- output compression
- bitrate tuning
- final MP4 export optimization

### Render Input Contract

The video engine should consume a structured payload:

- project branding
- template id and version
- scenes with selected assets
- timings
- subtitles
- CTA content
- audio configuration
- output settings

### Render Output Contract

- final MP4 URL
- preview URL if available
- render stats
- artifact manifest

## Asset Intelligence Plan

Build asset ingestion to support future enrichment.

Planned analysis capabilities:

- image tagging
- clip classification
- screenshot detection
- OCR
- speech transcription
- visual similarity search

Metadata should always be stored on `assets.metadata` and advanced results can be normalized into dedicated tables later.

## AI Memory Plan

Memory must be project-scoped and persistent.

Memory categories:

- successful hooks
- preferred styles
- reel history
- high-performing angles
- pacing preferences
- CTA preferences
- template preferences
- asset pairing patterns

Memory write triggers:

- script approved
- reel rendered
- analytics imported
- user manually edits preferences

Memory read triggers:

- hook generation
- script generation
- template selection
- reel optimization

## Frontend Structure Plan

Suggested `/frontend` app structure:

- `app/(marketing)`
- `app/(auth)`
- `app/dashboard`
- `app/dashboard/projects`
- `app/dashboard/projects/[projectId]`
- `app/dashboard/projects/[projectId]/library`
- `app/dashboard/projects/[projectId]/hooks`
- `app/dashboard/projects/[projectId]/scripts`
- `app/dashboard/projects/[projectId]/reels`
- `app/dashboard/projects/[projectId]/settings`

Suggested UI components:

- project switcher
- asset upload panel
- media grid and filters
- hook cards
- script review panel
- reel generation modal
- render status timeline
- project memory insights panel

## Frontend Experience Principles

- premium SaaS feel
- fast dashboard interactions
- low-friction reel generation
- strong information hierarchy
- default to clarity over flashy controls

Visual direction:

- clean layout language inspired by Linear, Notion, and Vercel
- restrained color system
- excellent typography
- responsive dashboard behavior

## Security and Tenancy

Requirements:

- project-scoped access control
- row-level security in Supabase
- signed upload URLs
- secure artifact access
- auditability for AI and render jobs

## Observability

Track:

- API latency
- queue latency
- AI stage latency
- render duration
- asset processing failures
- template usage
- reel generation success rate

This is necessary because asynchronous AI systems fail in non-obvious ways.

## MVP Build Stages

### Stage 1

- auth
- project system
- uploads
- categorized asset library
- one template

### Stage 2

- AI hooks and scripts
- subtitle engine
- automated rendering

### Stage 3

- AI memory
- analytics
- template marketplace foundations

### Stage 4

- autonomous content generation
- scheduling and posting
- optimization loop

## Recommended Initial Stack

- frontend: Next.js
- backend: Next.js API routes or dedicated Node service
- database: PostgreSQL via Supabase
- storage: Supabase Storage
- queue: Redis-backed queue such as BullMQ
- rendering: Remotion + FFmpeg
- validation: Zod
- shared contracts: TypeScript packages in `/shared`

## Coding Directive

Before writing implementation code:

1. finalize database schema
2. define backend modules
3. define API routes
4. define queue payload contracts
5. define AI pipeline interfaces
6. define render input and output contracts
7. define frontend information architecture

Code should follow this architecture instead of improvising feature by feature.

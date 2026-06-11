# Product Architecture

## Core Model

The platform is a persistent AI content workspace for brands, apps, creators, and businesses.

It should not behave like a stateless prompt-to-video tool. The core entity is the `project`, which acts as a long-term content engine with stored context and reusable assets.

Each project contains:

- media library
- branding assets
- app or business information
- previous reels
- AI-generated hooks and scripts
- reusable templates
- creator preferences
- AI memory and generation history

## Project Lifecycle

### 1. Project Creation

Users create projects such as:

- Lurnex AI
- Flair Tech
- Pizza Restaurant
- StudyTok Brand

Required project fields:

- `name`
- `description`
- `niche`
- `target_audience`
- `brand_tone`
- `cta_preferences`

### 2. Media Library

Assets belong to a project and remain reusable across many generations.

Required top-level categories:

- Screenshots
- Videos
- Branding
- Creator Assets
- Marketing Assets

Example subcategories:

- app screenshots
- UI pages
- dashboard previews
- demo clips
- walkthroughs
- product recordings
- logos
- fonts
- color palettes
- facecam videos
- B-roll
- voiceovers
- testimonials
- tweets
- reviews
- comments

The ingestion layer should support:

- manual tagging
- automatic categorization
- AI-generated metadata
- source tracking
- asset status tracking

### 3. AI Memory

Each project maintains memory that informs future outputs.

The AI should remember:

- brand tone
- preferred hooks
- previous successful reels
- CTA style
- editing preferences
- preferred templates
- useful asset combinations

Memory should be structured enough to query, summarize, and update after each reel generation.

### 4. Reel Generation Workflow

When a user clicks `Generate Reels`, the platform should:

1. Load project context and preferences
2. Select relevant assets from the media library
3. Generate multiple hook candidates
4. Produce scripts for chosen content angles
5. Select clips or screenshots intelligently
6. Build subtitles and on-screen text
7. Apply template transitions and visual rules
8. Attach music or audio defaults
9. Render a vertical reel
10. Export MP4

The primary experience should be near-fully automated, with optional review rather than manual timeline editing.

### 5. Content Angles

Projects support reusable content angles such as:

- productivity
- exam stress
- AI tools
- motivation
- luxury
- funny
- educational

Angles drive ideation and allow the same project assets to produce multiple reel concepts.

### 6. Templates

Templates are reusable generation systems, not just visual presets.

Initial templates:

- SaaS Promo
- StudyTok
- UGC Style
- Product Showcase
- AI App Promo

Template system requirements:

- dynamic text slots
- dynamic media slots
- transitions
- subtitle animation rules
- brand color support
- template versioning

## MVP Architecture

### Frontend Domains

- Auth and onboarding
- Project dashboard
- Media library
- Hooks and scripts
- Reel generation and render history
- Project settings

### Backend Domains

- Project management
- Asset ingestion and tagging
- Hook and script generation
- Template resolution
- Reel orchestration
- Render job processing
- AI memory updates

### Persistence Strategy

Use Supabase for:

- authentication
- PostgreSQL
- object storage for project assets
- row-level security
- background job coordination where appropriate

## System Boundaries

### Synchronous User Actions

- create project
- upload assets
- browse hooks and scripts
- trigger reel generation
- review reel status

### Asynchronous Jobs

- asset analysis
- auto-categorization
- metadata extraction
- script generation
- clip selection
- subtitle creation
- reel rendering
- export generation
- AI memory summarization

## Design Constraints

- Persist everything at the project layer
- Avoid forcing asset re-upload for future reels
- Store generation artifacts for reuse
- Keep schema flexible for future autonomous workflows
- Keep MVP operational with one template and one render path

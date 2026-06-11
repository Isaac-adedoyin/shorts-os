# AI Reel Automation Platform

This repository starts from the product architecture for a persistent AI-powered content workspace, not a one-shot video generator.

## Product Direction

Each user owns multiple long-lived projects. A project stores:

- media library
- branding assets
- app or business context
- previous reels
- generated scripts and hooks
- reusable templates
- creator preferences
- AI memory

The platform should continuously reuse project context so reel generation becomes more personalized and less manual over time.

## MVP Scope

The first MVP should support:

- project creation
- media uploads
- categorized asset library
- AI hook generation
- one reel template
- automatic reel rendering
- MP4 export

## Repository Structure

- `docs/product-architecture.md`: product and system architecture
- `docs/production-architecture-plan.md`: implementation architecture plan before coding
- `docs/mvp-roadmap.md`: delivery phases and implementation priorities
- `supabase/schema.sql`: PostgreSQL schema for the persistent project model

## Core Principles

- Optimize for automation, not manual timeline editing
- Keep project context persistent and reusable
- Support scalable reel generation workflows from the start
- Avoid over-engineering the first release

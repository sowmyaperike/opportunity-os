# OpportunityOS — Student Opportunity Workspace

A responsive React + TypeScript MVP for discovering, saving and tracking internships, hackathons, scholarships, programs and competitions.

## Included features

- Dashboard and opportunity statistics
- Search, category filters and sorting
- Skill-match filter based on profile skills
- Opportunity details modal
- Save / unsave opportunities
- Application tracker with statuses and notes
- Student profile and interests
- Deadline overview
- Local persistence using `localStorage`
- Responsive desktop and mobile layouts
- Optional Supabase starter schema

##DEMO LINK: https://drive.google.com/file/d/1iCsZzekcR6swOsc752IZDK8rUXLRqX62/view?usp=sharing

## Important data note

The included opportunity records are **demo records**, not live opportunities. Their dates, eligibility and organizations are illustrative. Replace them with opportunities collected from official sources and verify each listing before publishing. Do not scrape sites in ways that violate their terms.

## Requirements

- Node.js 20.19+ or 22.12+ recommended for Vite 8
- npm
- VS Code (recommended)

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## Production build check

```bash
npm run build
npm run preview
```

## Where to edit demo opportunity data

Open `src/App.tsx` and edit the `demoOpportunities` array near the top. Each record has:

- `title`
- `organization`
- `category`
- `description`
- `deadline` (YYYY-MM-DD)
- `location`, `mode`
- `tags`
- `eligibility`
- `url` (official source page)
- `verified` (set true only after a human has checked the source and details)
- `source`

The initial records use `example.com` and must be replaced before launch.

## Persistence

Saved opportunities, applications and profile are stored in the current browser using localStorage. This means:
- Data remains after refresh on the same browser/device.
- Data is not shared across devices or users.
- Clearing browser storage removes local MVP data.
- This is not a substitute for authentication and a production database.

## Optional Supabase next step

1. Create a Supabase project.
2. Open the Supabase SQL Editor.
3. Run `supabase/schema.sql`.
4. Copy `.env.example` to `.env`.
5. Add your project URL and anon/public key to `.env`.
6. Implement authenticated Supabase reads/writes before claiming cross-device sync.

Never put a Supabase service-role key in frontend code. Only the anon/public key belongs in a browser app, protected by correct Row Level Security policies.

## Suggested production-readiness work

Before public launch, add authentication, server-side validation, admin-only listing management, verified-source review, email reminders, rate limiting, monitoring, privacy policy, terms, accessibility checks, and automated tests.

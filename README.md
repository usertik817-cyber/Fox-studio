# FAX STUDIO — Phase 1 foundation

This repository contains the first working foundation for FAX STUDIO: a responsive Persian/RTL landing page, Supabase-backed email/password registration and login, email confirmation callback, password recovery, a protected dashboard, unique FAX IDs, and persistent project records. Visual/code editors, publishing, payments and admin access are not implemented yet and are not represented as available features.

## Requirements

- Node.js 20+
- A Supabase project (the free tier is sufficient for development)

## Local setup

1. Install dependencies: `npm install`.
2. Copy `.env.example` to `.env.local` and fill in the Supabase project URL and anon/public key from **Project Settings → API**. Set `NEXT_PUBLIC_SITE_URL=http://localhost:3000` for local work.
3. In Supabase **SQL Editor**, run `supabase/schema.sql` once. It creates profiles and project tables, row-level security policies, and a database trigger that creates a unique `FAX-######` account ID for each new auth user.
4. In Supabase **Authentication → URL Configuration**, set the Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to the allowed redirect URLs. Configure an SMTP provider before testing confirmation/recovery email delivery; Supabase's built-in mail service is rate-limited for development.
5. Run `npm run dev`, then visit `http://localhost:3000`.

For deployment, set the same environment variables in the hosting provider, use the deployed origin as `NEXT_PUBLIC_SITE_URL`, and add its `/auth/callback` URL to Supabase's allowed redirects. Never expose a Supabase service-role key in the browser or commit secrets.

## Included in this phase

- Responsive home page with FAX STUDIO branding, feature roadmap, Pro information, and only the requested two top-level menu links.
- Secure authentication delegated to Supabase Auth; passwords are not stored by this app.
- Sign-up, sign-in, email callback, sign-out and password reset/update flows.
- User-scoped dashboard and profile ID; database RLS scopes project records to their owner.
- Create and list project records (full project editing is a later phase).
- `.env.example` and database schema for repeatable setup.

## Not yet included

Visual/code editing, media storage, project revisions, templates, 2D game editor, live preview, exports, deployment, paid subscriptions/manual admin activation, real admin panel, ads, and the external bot-builder link are future work. The Pro card is informational only and accepts no payment. Admin functionality is deliberately unavailable until server-side role management is implemented.

## Verification

No build or automated test was run when these files were committed. After setup run `npm run build`; test registration, confirmation, login, recovery, dashboard access and project persistence using a test Supabase project.

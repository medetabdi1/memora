# Memora

**Every guest. Every memory. One QR code.**

Wedding QR photo sharing SaaS — guests upload photos and videos via QR code with no app or login. Couples manage everything from a dashboard with auto-timeline organization.

## Features (MVP)

- **Guest upload flow** — scan QR, choose photos, upload in seconds (no account)
- **Offline retry** — uploads queue and retry when connection returns
- **Couple dashboard** — create events, view gallery, download QR codes
- **Auto timeline** — photos grouped by time of day (Ceremony, Reception, Dancing)
- **QR code generation** — branded with your event theme color
- **Upload limits** — trial plan with 50 uploads (configurable per plan)

## Tech Stack

- Next.js 16 (App Router) + TypeScript + Tailwind CSS
- PostgreSQL + Drizzle ORM
- Clerk authentication (couples/admins)
- Local file storage (dev) / Cloudflare R2 (production)

## Quick Start

### 1. Install dependencies

```bash
cd memora
npm install
```

### 2. Set up environment variables

Copy `.env.example` to `.env.local` and fill in:

```bash
cp .env.example .env.local
```

Required:
- `DATABASE_URL` — PostgreSQL connection string ([Neon](https://neon.tech) or [Supabase](https://supabase.com) free tier works)
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` + `CLERK_SECRET_KEY` — from [clerk.com](https://clerk.com)
- `NEXT_PUBLIC_APP_URL` — `http://localhost:3000` for local dev

### 3. Push database schema

```bash
npm run db:push
```

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Usage Flow

1. **Sign up** → Create account via Clerk
2. **Create event** → Dashboard → New Event → fill in wedding details
3. **Share QR code** → Download QR or copy guest link (`/e/your-event-slug`)
4. **Guests upload** → Scan QR on phone, select photos, done
5. **View gallery** → Dashboard shows all uploads in grid or timeline view

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── dashboard/            # Couple dashboard (auth required)
│   ├── e/[slug]/             # Guest upload page (public)
│   └── api/                  # REST API routes
├── components/
│   ├── guest/                # Guest-facing upload UI
│   └── dashboard/            # Dashboard components
└── lib/
    ├── db/                   # Drizzle schema + connection
    └── storage/              # File upload handling
```

## Roadmap

- [ ] SMS upload reminders (Twilio)
- [ ] AI blur detection + duplicate grouping (OpenAI)
- [ ] Day-after "best photos" email
- [ ] Stripe payments (Essential $49 / Premium $79)
- [ ] Cloudflare R2 production storage
- [ ] Photographer white-label B2B plan
- [ ] ZIP download all photos

## Deployment

- **Frontend/API:** [Vercel](https://vercel.com)
- **Database:** [Neon](https://neon.tech) or [Supabase](https://supabase.com)
- **Storage:** Cloudflare R2
- **Auth:** Clerk

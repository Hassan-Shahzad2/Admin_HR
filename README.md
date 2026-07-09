# TalentBoard — HR Admin Dashboard

A modern, responsive Applicant Tracking System (ATS) dashboard for an AI-powered resume
screening pipeline. Built with **React + TypeScript + Vite + Tailwind CSS** and connected
**directly** to your existing Supabase database. No custom backend.

## Features

- **Admin login** using Supabase Authentication (email + password) → redirects to `/dashboard`
- **Dashboard** with stat cards: Total Applications, Shortlisted, Rejected, Pending, Average AI
  Score, Shortlisting Rate %
- **Candidate table** — Name, Email, Phone, Education, AI Score, Status, Applied Date
- **Search** by name, email, skills, or education
- **Filters** by status (Pending / Shortlisted / Rejected) and by AI score band
- **Candidate detail** slide-in panel: personal info, education, skills as tags, experience, and
  an AI evaluation card (score, selection decision, reason, status)
- **Status management** — change a candidate's status; the update is written to Supabase
  immediately and reflected live
- **Analytics** — applications over time, status distribution, AI score distribution, average
  score by status
- **Sticky sidebar** — Dashboard, Candidates, Analytics, Settings, Logout
- Loading states, empty states, hover animations, responsive down to mobile
- **Live updates** via Supabase Realtime
- **Read-only** everywhere except the `status` field

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Supabase

Copy the example env file and fill in your project's values (Supabase dashboard →
Project Settings → API):

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

### 3. Run

```bash
npm run dev
```

Open the printed local URL (default http://localhost:5173).

### 4. Build for production

```bash
npm run build
npm run preview
```

## Database

The app reads from your existing table named **`Candidates`** and expects only these columns:

```
id, name, email, phone, education, skills, experience,
score, selected, reason, status, created_at
```

No additional columns are assumed. `skills` may be a Postgres array, a JSON array string, or a
delimited string (comma / semicolon / newline) — all are parsed automatically.

## Authentication setup

Login uses Supabase Auth (`signInWithPassword`). Create an admin user in your Supabase
dashboard under **Authentication → Users**, or enable email sign-ups. There is no separate
"admin" flag — anyone who can authenticate can access the dashboard, so only create accounts for
your HR team.

## Row Level Security (RLS)

If RLS is enabled on the `Candidates` table (recommended), add policies allowing authenticated
users to `SELECT` and `UPDATE`. Example:

```sql
-- Allow signed-in users to read candidates
create policy "read candidates"
on "Candidates" for select
to authenticated
using (true);

-- Allow signed-in users to update the status field
create policy "update candidates"
on "Candidates" for update
to authenticated
using (true)
with check (true);
```

To lock editing to the `status` column at the database level, use a column-scoped grant or a
trigger; the app itself only ever writes `status`.

## Notes

- The dashboard never generates fake data. If the table is empty or unreachable, you'll see empty
  and error states, respectively.
- "Shortlisting rate" is the share of candidates advancing past Pending/Rejected
  (Shortlisted, Interview Scheduled, Interviewed, or Selected).

## Tech

React 18 · TypeScript · Vite 5 · Tailwind CSS 3 · Supabase JS SDK · Recharts · lucide-react

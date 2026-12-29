# TalentBoard — HR Admin Dashboard

The recruiter side of [AI HR Resume Screening](https://github.com/Hassan-Shahzad2/Resume_Validator): a responsive
dashboard for the candidates that its n8n workflow has read and scored. Built with **React + TypeScript + Vite + Tailwind CSS** and connected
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

Login uses Supabase Auth (`signInWithPassword`).

1. **Turn off public sign-ups** under **Authentication → Sign In / Providers**. They are on by default, and the
   anon key is visible in the browser, so anyone could otherwise create an account.
2. Create each recruiter under **Authentication → Users**.
3. Give them the `hr` role. Users can't change `app_metadata` themselves:

```sql
update auth.users
set raw_app_meta_data = raw_app_meta_data || '{"role": "hr"}'
where email = 'recruiter@example.com';
```

## Row Level Security (RLS)

Enable RLS on the `Candidates` table. Without it, the public anon key can read every candidate.
These policies let only the `hr` role in, and only change `status`:

```sql
alter table "Candidates" enable row level security;

create policy "read candidates"
on "Candidates" for select
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'hr');

create policy "update candidates"
on "Candidates" for update
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'hr')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'hr');

revoke update on "Candidates" from anon, authenticated;
grant update (status) on "Candidates" to authenticated;
```

Recruiters need to sign in again after their role is set.

## Notes

- The dashboard never generates fake data. If the table is empty or unreachable, you'll see empty
  and error states, respectively.
- "Shortlisting rate" is the share of candidates advancing past Pending/Rejected
  (Shortlisted, Interview Scheduled, Interviewed, or Selected).

## Tech

React 18 · TypeScript · Vite 8 · Tailwind CSS 3 · Supabase JS SDK · Recharts · lucide-react

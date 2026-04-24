# ⚽ Elite Pitch — Football Scout Analytics

Pakistan's local football academy analytics platform.

---

## 🚀 Getting Started (Local)

### Step 1 — Set up Supabase
1. Go to https://supabase.com and create a free project
2. Go to SQL Editor → paste the contents of `database/schema.sql` → click Run
3. Go to Settings → API → copy your Project URL and anon public key

### Step 2 — Configure environment
1. Open the `frontend/` folder
2. Copy `.env.example` and rename it to `.env`
3. Fill in your Supabase URL and key:
```
VITE_SUPABASE_URL=https://yourproject.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

### Step 3 — Install and run
Open a terminal, navigate to the `frontend/` folder and run:
```bash
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

---

## 🌐 Going Live (Free — Vercel)

### Step 1 — Push to GitHub
```bash
cd frontend
git init
git add .
git commit -m "Elite Pitch v1"
```
Go to github.com → New Repository → name it `elite-pitch` → follow the push instructions

### Step 2 — Deploy on Vercel
1. Go to https://vercel.com → Sign in with GitHub
2. Click "Add New Project" → Import your `elite-pitch` repo
3. Set Root Directory to `frontend`
4. Add Environment Variables (same as your .env):
   - VITE_SUPABASE_URL
   - VITE_SUPABASE_ANON_KEY
5. Hit Deploy

You'll get a free URL like: https://elite-pitch-xyz.vercel.app
Works on any phone, laptop, anywhere — completely free.

---

## 📁 Project Structure

```
ElitePitch/
├── frontend/          ← React app
│   ├── src/
│   │   ├── lib/supabase.js       ← DB connection
│   │   ├── components/ui/        ← Navbar, Modal
│   │   └── pages/                ← Home, LiveMatchday, TrainingLab, Vault
│   └── .env                      ← Your secret keys (never commit this)
└── database/
    └── schema.sql                ← Run this in Supabase once
```

---

## 🎯 Features

- **Live Matchday** — Real-time match tracking, role-specific stats, timeline
- **Training Lab** — Sessions, attendance with arrival times, drill results
- **Vault** — Player profiles, career stats, per-match breakdowns

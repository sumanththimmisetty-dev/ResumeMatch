# ResumeMatch - AI Resume Screening Platform

## Overview

ResumeMatch is a full-stack web application that automates resume screening using TF-IDF cosine similarity and skill matching via scikit-learn. Built with **React + Vite + Tailwind v4** for the frontend and **FastAPI + MongoDB** for the backend, it enables users to create jobs, upload resumes, and receive automated match scores with recommendations.

**No external AI API keys required** - all matching runs locally using sentence-transformers and scikit-learn, making it cost-free and privacy-preserving.

## Quick Start

### Prerequisites
- Node.js (v24+) and Python (3.11+)
- MongoDB (local or Atlas cloud)
- Clerk account for authentication (free tier)

### Backend Setup
```bash
cd backend
python -m venv .venv
.\.venv\Scripts\activate  # Windows
pip install -r requirements.txt
# Update backend/.env with:
# - MONGO_URL (your MongoDB connection string)
# - DB_NAME=resume_match
# - CORS_ORIGINS=http://localhost:3000
# - CLERK_PUBLISHABLE_KEY=pk_test_...
# - CLERK_SECRET_KEY=sk_test_...
uvicorn server:app --host 0.0.0.0 --port 8001
```

### Frontend Setup
```bash
cd frontend
npm install  # or: yarn install
npm run dev  # Runs on http://localhost:3003 (or 3000/3002)
```

### Access
- **Frontend**: http://localhost:3003
- **Backend API**: http://localhost:8001
- **API Proxy**: Vite proxies `/api/*` → port 8001 automatically

## Features

- **Resume Upload**: PDF, DOCX, and TXT file support with text extraction
- **Automated Scoring**: TF-IDF + skill matching + text overlap = match percentage (0-100)
- **Recommendations**: Shortlist (>=75), Maybe (50-74), Reject (<50)
- **Candidate Ranking**: Leaderboard sorted by match percentage
- **Skill Analysis**: Matched skills (green) and missing skills (red) per candidate
- **Breakdown Scores**: Skills (%), Experience (%), Domain (%) per candidate
- **CSV Export**: One-click download of candidate rankings
- **Job Management**: Create jobs with fixed-size description boxes (scrollable)
- **Authentication**: Clerk-based sign-in/sign-up
- **Data Isolation**: Each user's data isolated in MongoDB via user_id
- **Responsive Design**: Tailwind v4 + shadcn/ui, dark mode default

## Project Structure

```
ResumeMatch/
├── backend/           # FastAPI + MongoDB
│   ├── server.py      # App entry point
│   ├── clerk_auth.py  # Clerk auth proxy
│   ├── matcher.py     # TF-IDF + skill matching
│   ├── lib/           # DB, dates, utilities
│   ├── models/        # Pydantic models
│   └── routers/       # API routes
├── frontend/          # React + Vite
│   ├── src/           # Source code
│   ├── package.json   # npm dependencies
│   └── vite.config.ts # Dev config with /api proxy
├── .gitignore         # Necessary exclusions
├── README.md          # This file
└── template.md        # ⚠️ Delete me (original template)
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/clerk/config` | Get Clerk auth config |
| GET | `/api/stats` | Dashboard stats |
| GET | `/api/jobs` | List user's jobs |
| POST | `/api/jobs` | Create job |
| GET | `/api/jobs/:id` | Get job details |
| DELETE | `/api/jobs/:id` | Delete job + candidates |
| GET | `/api/jobs/:id/candidates` | List candidates (ranked) |
| POST | `/api/jobs/:id/candidates/upload` | Upload & score resume (file) |
| POST | `/api/jobs/:id/candidates/text` | Upload & score resume (text) |
| PATCH | `/api/candidates/:id` | Update candidate recommendation |
| DELETE | `/api/candidates/:id` | Remove candidate |

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19 + Vite + Tailwind v4 + shadcn/ui |
| State Mgmt | TanStack Query |
| Backend | FastAPI + Python 3.11+ |
| ORM/ODM | MongoDB + Motor (async) |
| NLP/ML | scikit-learn, sentence-transformers |
| Auth | Clerk (free tier) |
| File Parsing | pypdf, python-docx |
| Styling | Tailwind v4 + custom CSS variables |

## Deployment

### Option 1: Local Development
```bash
# Backend
cd backend && .venv\Scripts\activate && uvicorn server:app --port 8001

# Frontend  
cd frontend && npm run dev  # http://localhost:3003
```

### Option 2: Production Deployment
1. **MongoDB**: Set up MongoDB Atlas (free M0 tier)
2. **Clerk**: Get free keys at clerk.com
3. **Update `.env`**: Replace placeholder credentials
4. **Build**: `cd frontend && npm run build`
5. **Host**: Deploy backend (Python/any platform) + frontend (Vercel/Render/Railway)

### Environment Variables (`backend/.env`)
```
MONGO_URL=mongodb+srv://<username>:<password>@cluster.mongodb.net/resume_match?retryWrites=true&w=majority
DB_NAME=resume_match
CORS_ORIGINS=http://localhost:3000,http://localhost:3003
# Clerk keys from https://clerk.com
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

### GitHub Deployment
```bash
git remote add origin git@github.com:username/resumematch.git
git push -u origin master
```

## UI Design Guidelines (from template)

- **Color Scheme**: Dark mode default (#090A0F background, #111420 panels, #10B981 accent)
- **Typography**: Geist Variable (sans), Plus Jakarta Sans (heading), JetBrains Mono (mono)
- **Components**: shadcn/ui base-nova style, pill-shaped badges, glassmorphism headers
- **Layout**: Asymmetric bento grids, command-center side-by-side workbenches
- **Badges**: Pill-shaped with explicit background/text contrast (emerald/amber/rose)
- **Icons**: Lucide (no AI emojis), base-ui icons
- **Accessibility**: WCAG AA, prefer-reduced-motion support, descriptive data-testid attributes

## What's Included

✅ 75+ files in git repository  
✅ Backend: FastAPI + MongoDB + TF-IDF matching  
✅ Frontend: React + Vite + Clerk auth  
✅ Resume parsing: PDF/DOCX/TXT  
✅ Candidate scoring & ranking  
✅ CSV export functionality  
✅ Fixed-size description boxes with scrolling  
✅ Sign out redirects to landing page  
✅ Leaderboard shows filenames  
✅ Git-initialized repository  
✅ .gitignore with necessary exclusions  
✅ No external API keys (local matching only)  

## What's NOT Included (and why)

- ❌ `template.md` - Original template file (to be deleted)
- ❌ `emergentintegrations` - Removed (no LLM API needed)
- ❌ Secret files - Never commit `.env`, credentials, API keys
- ❌ `node_modules/` / `venv/` - Listed in `.gitignore`
- ❌ `template.md` - Redundant with README

## Development

```bash
# Install dependencies
cd backend  && pip install -r requirements.txt
cd frontend && npm install

# Run development
cd backend  && uvicorn server:app --port 8001
cd frontend && npm run dev  # http://localhost:3003

# Type check
cd frontend && npm run typecheck

# Test backend imports
cd backend  && python -c "import server; print('OK')"
```
# ScamShield AI — Frontend

**Tagline:** *Think Before You Trust.*

The React + TypeScript + Vite + Tailwind CSS frontend for **ScamShield AI**, converted directly from the saved Stitch UI design and wired to the Python FastAPI backend.

---

## 1. Implemented Pages

- **Dashboard (`/`)** — Overview, quick AI Message Inspector with local scam-keyword scanning, safety stats, recent scan activity, weekly risk trend SVG chart, and safety tip card.
- **Message Analyzer (`/analyzer`)** — Full message input workspace with local scam-keyword scanning, character counter, language selector (`auto`, `English`, `Hindi`, `Hinglish`), clipboard paste, clear button, 4 realistic sample cards (Fake Job/Internship, Suspicious OTP, Fake Payment, Normal Message), loading states, and honest backend unavailability/error reporting. Custom scam categories and comma-separated keywords are saved in browser localStorage.
- **Analysis Results (`/results`)** — Radial SVG risk gauge (`0–100`), distinctive `LOW RISK` / `SUSPICIOUS` / `HIGH RISK` styling, confidence badge, detected warning signs, inline highlighted suspicious phrases, passive URL inspection breakdown, recommended actions, reset/copy report controls, and responsible AI disclaimer.
- **Scan History (`/history`)** — Integrates with `GET /api/v1/history` & `DELETE /api/v1/history` when available, falls back cleanly to redacted `localStorage` previews, and includes search + risk level filter pills (`All`, `High Risk`, `Suspicious`, `Low Risk`).
- **Scam Awareness (`/awareness`)** — 6 interactive educational guides (Phishing, Fake Job Offers, OTP Scams, UPI Fraud, Fake Internships, Social Media Impersonation) with modal details and one-click analyzer testing.
- **Settings (`/settings`)** — Language detection preferences, privacy controls (identifier masking & local history toggle), live FastAPI `/health` connection tester, and Clear History action.
- **Help & Support (`/help`)** — Emergency cybercrime response steps (Helpline `1930`), FAQs, and feedback form.

---

## 2. Project Structure

```text
frontend/
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
├── vercel.json
├── .env.example
└── src/
    ├── config/api.ts             # Central API URLs using VITE_API_BASE_URL
    ├── types/analysis.ts         # TypeScript interfaces matching FastAPI schemas
    ├── services/scamShieldApi.ts # Fetch wrapper with timeout & response validation
    ├── hooks/                    # useSettings, useScanHistory, useAnalyzeMessage
    ├── utils/                    # formatters, privacy masking, and local scam-pattern matching
    ├── data/                     # sample messages & awareness guides
    ├── components/               # Layout, BrandLogo, ScamMessageScanner, RiskBadge, RiskGauge, etc.
    └── pages/                    # All 7 application pages
```

---

## 3. Local Development

### Prerequisites
- Node.js **18+** (tested with Node 26.7)
- Running FastAPI backend (see `../backend/README.md`)

### Setup & Run
```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Environment Variables
Create `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:8000
```

### Build & Typecheck
```powershell
npm run typecheck
npm run build
```

---

## 4. Deploying to Vercel

`frontend/vercel.json` is preconfigured with SPA rewrites so React Router paths (`/analyzer`, `/results`, `/history`, etc.) work on page refresh.

1. Push your repository to GitHub/GitLab/Bitbucket.
2. In **Vercel**, click **Add New Project** and import the repository.
3. Set **Root Directory** to `frontend`.
4. Keep **Framework Preset** as **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
5. Under **Environment Variables**, add:
   - **Name:** `VITE_API_BASE_URL`
   - **Value:** Your deployed FastAPI backend URL (e.g. `https://scamshield-api.onrender.com`, without a trailing slash)
6. Ensure your deployed backend's `CORS_ORIGINS` environment variable includes your Vercel domain (e.g. `https://scamshield-ai.vercel.app`).
7. Click **Deploy**.

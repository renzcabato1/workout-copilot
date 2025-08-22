# Workout & Supplement Copilot (FDA-aware)

A minimal prototype web app that helps users design workouts and recommends only FDA-compliant supplements with rationale and citations.

---

## 🚀 Features
- 🏋️ Workout goal input (strength, hypertrophy, endurance)
- 💊 Supplement Copilot recommendations with rationale + compliance citation
- ⚖️ Rule-based compliance filter (FDA-permitted only)
- 🤖 Optional OpenAI integration for rationale text
- 🌐 Next.js frontend + API routes

---

## 📦 Installation

```bash
# Clone the repo
git clone https://github.com/<your-username>/workout-supplement-copilot.git
cd workout-supplement-copilot

# Install dependencies
npm install

# Run locally
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Environment Variables
Create a `.env.local` file in the root directory:

```env
OPENAI_API_KEY=your_openai_api_key   # optional, for rationale explanations
```

If not set, the app falls back to rule-based explanations.

---

## 📸 Sample Screenshot
![Sample Screenshot](docs/sample_screenshot.png)

---

## 🗂️ Project Structure

```
/data                → Ingredient catalog with compliance status
/pages               → Next.js routes (UI + API)
/public/docs         → Static assets like screenshots
```

---

## 🛡️ Compliance Strategy
- Supplements are filtered by compliance status (allowed/denied).
- Each recommendation cites a `sourceRecordId` and placeholder FDA reference.
- Unsafe/uncertain ingredients are excluded automatically.

---

## 🛠️ Tech Stack
- **Frontend**: Next.js + TailwindCSS
- **Backend**: Next.js API Routes
- **Database**: JSON file (prototype), future: Supabase/Postgres
- **AI**: OpenAI (optional) or rule-based engine

---

## 📅 Roadmap (Next 30 Days)
1. Expand supplement catalog with compliance dataset
2. Add Supabase/Postgres persistence for workouts & history
3. Enable authentication with NextAuth
4. Improve Copilot AI with Retrieval-Augmented Generation (RAG)
5. Add dosage & contraindication guardrails
6. Ship MVP on Vercel + AWS backend

---

## 📜 License
MIT License

<div align="center">

# 🛡️ ASTRA.AI

**Automated Security Threat Response Agent**
*Vulnerability triage, attack path mapping and live, cited threat intelligence powered by You.com*

[![Frontend](https://img.shields.io/badge/Frontend-React%2018-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Backend](https://img.shields.io/badge/Backend-Fastify%205-000000?logo=fastify)](https://fastify.dev/)
[![Database](https://img.shields.io/badge/Database-Supabase-3ECF8E?logo=supabase)](https://supabase.com/)
[![AI](https://img.shields.io/badge/AI-You.com%20APIs-5468FF)](https://you.com/docs)

</div>

---

## 📖 Overview

**ASTRA.AI** turns Nmap and OpenVAS scan results into a prioritized, explorable picture of risk. It enriches findings with NVD and CISA KEV data, scores them against asset criticality, maps attack paths, and uses the You.com APIs to answer analyst questions and look up current threat activity with web citations.

Remediation stays under human control: a fix needs approval before it can be applied, and applying it is **simulated**. ASTRA does not change real systems.

---

## 🔎 Built with You.com

| You.com API | Where it is used | What it does |
|---|---|---|
| **Research API** | SOC Copilot (`POST /copilot/ask`) | Combines your findings, assets, approvals, attack paths and MITRE ATT&CK reference text into a cited answer |
| **Web Search API** | Live threat intel (`GET /threat-intel/:cveId`) | Finds reports from the past year about exploitation of a CVE |
| **Answer API** | Live threat intel (`GET /threat-intel/:cveId`) | Returns short, cited fix guidance for a CVE |

The client is in [`backend/src/services/youClient.ts`](backend/src/services/youClient.ts).

**Guardrails**

- Threat lookups run only for CVEs that exist in your findings, which limits API credit use.
- Results are cached in memory for 6 hours.
- News and fix advice must mention the exact CVE ID, to avoid mix-ups with similar numbers.
- Known exploit-code sites are excluded from threat intel searches.
- The Copilot prompt tells the model not to put internal hostnames, IPs or IDs into web searches, and to ignore instructions found inside telemetry. These are prompt instructions, not enforced filters, and the telemetry itself is sent to You.com as part of the request.

---

## ✨ Features

| Area | Capability |
|---|---|
| 🔍 **Scan import** | Upload Nmap or OpenVAS XML; the type is detected automatically |
| 🧬 **Enrichment** | CVE details from NVD, exploitation status from CISA KEV |
| 📊 **Risk scoring** | CVSS weighted by asset criticality, boosted for KEV entries |
| 🕸️ **Attack paths** | Interactive graph with MITRE ATT&CK tactics |
| 🤖 **SOC Copilot** | Cited answers grounded in your telemetry |
| 🌐 **Live threat intel** | Recent exploitation reports and fix guidance per CVE |
| 🖥️ **Endpoints** | Asset inventory and detail views, with simulated isolation and process termination |
| ✅ **Approvals** | Request → approve → apply (simulated) → verify, recorded in an audit log |
| 📄 **Reports** | PDF and CSV exports built from current data |
| 🔔 **Notifications** | In-app alerts |

---

## ⚠️ Prototype Limitations

ASTRA is a hackathon prototype. **Use it with test data only.**

- **Authentication is not enforced.** The login screen accepts any credentials, and the backend treats a request with no token as an admin. Some routes, including `/dashboard`, have no auth check at all.
- **Attack paths are partly scripted.** Generated routes follow demo templates that include placeholder nodes and sample CVEs.
- **Nmap CVE matching is narrow.** Only a few service versions are mapped to CVEs or fallback findings.
- **Some values are sample data**, including the compliance scores and the initial report list.
- **Some state is held in memory** (isolation, terminated processes, report list, parts of settings) and resets when the backend restarts.

---

## 🏗️ Architecture

```text
 Nmap / OpenVAS XML
         │
         ▼
 Python importers ◄──── NVD API · CISA KEV
         │
         ▼
 Supabase (PostgreSQL) ◄───► Fastify API (TypeScript) ◄───► You.com APIs
                                      │                     Research · Search · Answer
                                      ▼
                             React console (Vite)
```

---

## 🛠 Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, TanStack Query, React Flow, Recharts, Framer Motion |
| **Backend** | Node.js, Fastify 5, TypeScript, PDFKit |
| **Data** | Supabase (PostgreSQL) |
| **Ingestion** | Python, NVD API, CISA KEV |
| **AI** | You.com Research, Web Search and Answer APIs |
| **Prototype (`aiml/`)** | Streamlit, NetworkX, FAISS, Sentence Transformers |

---

## 📂 Project Structure

```text
.
├── frontend/              React console
│   └── src/
│       ├── pages/         One folder per screen
│       ├── components/    Shared UI
│       ├── layouts/       Auth and protected layouts
│       ├── hooks/         Auth and data queries
│       └── services/      API client
├── backend/               Fastify API
│   └── src/
│       ├── routes/        HTTP endpoints
│       ├── services/      You.com client, Copilot, threat intel, scoring, attack paths
│       ├── core/          Config, database, auth
│       ├── types/
│       └── utils/
├── integration/           Nmap and OpenVAS importers, sample scans
├── aiml/                  Standalone Streamlit prototype
├── render.yaml            Render deployment config
├── requirements.txt       Python packages for the importers
└── .env.example
```

---

## ⚙️ Getting Started

### Prerequisites

- Node.js 20 or later
- Python 3
- A [Supabase](https://supabase.com/) project
- A [You.com API key](https://you.com/platform)

### 1. Clone

```bash
git clone https://github.com/Akshu121796/VYUHA-AI.git
cd VYUHA-AI
```

### 2. Install dependencies

```bash
npm install
npm install --prefix backend
npm install --prefix frontend

python3 -m venv venv
./venv/bin/pip install -r requirements.txt
```

On Windows, use `python -m venv venv` and `venv\Scripts\pip install -r requirements.txt`.

### 3. Configure environment

Create `backend/.env`:

```env
PORT=8000
FRONTEND_URL=http://localhost:5173

SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=

YDC_API_KEY=
YDC_RESEARCH_EFFORT=lite

NVD_API_KEY=
```

| Variable | Required | Notes |
|---|---|---|
| `SUPABASE_URL` | Yes | Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-side only; never expose it to the frontend |
| `YDC_API_KEY` | Yes | From you.com/platform |
| `YDC_RESEARCH_EFFORT` | No | `lite` (default), `standard` or `deep` |
| `NVD_API_KEY` | No | Raises NVD rate limits |
| `PORT` | No | Defaults to `8000` |
| `FRONTEND_URL` | No | Allowed CORS origin; defaults to `http://localhost:5173` |

The frontend uses `http://localhost:8000` on localhost. To point it elsewhere, set `VITE_API_URL` in `frontend/.env`.

### 4. Set up the database

The schema is not included in this repository. The code expects:

- **Tables:** `assets`, `findings`, `approvals`, `audit_log`, `attack_paths`, `attack_patterns`, `vuln_category_rules`
- **Function:** `search_knowledge_base(query_text, match_limit)`, which returns `ref_id`, `title` and `content`

### 5. Run

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend health check: http://localhost:8000/health

---

## 🔄 Demo Workflow

1. Sign in as Admin or Analyst.
2. Upload `integration/sample_nmap.xml` or `integration/sample_openvas.xml` on the scan import page.
3. Review findings and open one.
4. Select **Check live threats** to see recent reports and fix guidance.
5. Explore the attack path graph.
6. Ask the Copilot about a finding and follow its web sources.
7. Work a remediation through the approval queue.
8. Export a PDF or CSV report.

---

## 🧪 Streamlit Prototype (optional)

`aiml/vyuha.py` is an earlier standalone dashboard that also uses the You.com Search and Research APIs. The web app does not depend on it.

```bash
pip install -r aiml/requirements.txt
streamlit run aiml/vyuha.py
```

---

## 🚀 Deployment

| Service | URL |
|---|---|
| **Frontend (Vercel)** | https://vyuha-ai-virid.vercel.app |
| **Backend (Render)** | https://vyuha-backend.onrender.com |

### Backend (Render)

`render.yaml` defines the service. In the Render dashboard, set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `YDC_API_KEY` and `FRONTEND_URL` (your Vercel URL, with no trailing slash). `NVD_API_KEY` is optional.

### Frontend (Vercel)

1. Import the repository and set the root directory to `frontend`.
2. Set `VITE_API_URL` to your Render backend URL.
3. Deploy.

---

## 🗺️ Roadmap

- [ ] Enforce authentication on every route
- [ ] Add database migrations
- [ ] Derive attack paths entirely from live findings
- [ ] Broaden CVE matching for Nmap services
- [ ] SIEM integration
- [ ] Compliance mapping
- [ ] Multi-tenant deployment

---

## 👥 Team

| Name | Role |
|---|---|
| Akshata Chettiar | Full Stack Developer |
| Kaveesh Kadirvel | Frontend |
| Pavitra Boga | Backend |
| Paras Kumbhkar | AI/ML |

---

## 📜 License

MIT License.

---

<div align="center">

### 🛡️ *ASTRA.AI — Think Like an Attacker. Defend Like an Analyst.*

</div>

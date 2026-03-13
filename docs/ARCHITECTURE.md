# Sylithe Gov Agent — Architecture

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                    CITIZEN BROWSER / MOBILE                         │
│                   Next.js Dashboard (Port 3000)                     │
│   Landing → Onboarding → Dashboard → Schemes → Docs → Applications │
└──────────────────────────────┬──────────────────────────────────────┘
                               │ HTTPS / REST API
┌──────────────────────────────▼──────────────────────────────────────┐
│               FASTAPI BACKEND (Port 8000)                           │
│  /api/users  /api/schemes  /api/documents  /api/applications        │
│  /api/agent  /api/n8n                                               │
│                                                                     │
│  ┌─────────────────┐  ┌──────────────────┐  ┌──────────────────┐   │
│  │  Auth Middleware │  │ Eligibility API  │  │  n8n Proxy API   │   │
│  └─────────────────┘  └──────────────────┘  └──────────────────┘   │
└─────────┬──────────────────────┬──────────────────────┬────────────┘
          │                      │                      │ Webhook
┌─────────▼──────────┐  ┌───────▼────────┐  ┌──────────▼──────────┐
│   PostgreSQL DB    │  │   Qdrant       │  │   n8n Automation    │
│   Port 5432        │  │  Vector DB     │  │   Engine (5678)     │
│                    │  │  Port 6333     │  │                     │
│  users             │  │  scheme_vecs   │  │  Workflow 1: Crawl  │
│  schemes           │  │  doc_vecs      │  │  Workflow 2: OCR    │
│  applications      │  └───────────────┘  │  Workflow 3: Apply  │
│  documents         │                      │  Workflow 4: Notify │
│  agent_tasks       │  ┌───────────────┐  │  Workflow 5: Retry  │
│  workflow_logs     │  │  Redis Queue  │  └──────────┬──────────┘
└────────────────────┘  │  Port 6379    │             │
                        │  task queue   │  ┌──────────▼──────────┐
                        └───────────────┘  │  Headless Browser   │
                                           │  (Playwright/Puppeteer)│
┌─────────────────────────────────────────▶│  Portal Automation  │
│              AGENT LAYER                 └─────────────────────┘
│                                                                    │
│  AgentPlanner (ReAct Loop)                                         │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌──────────────────────┐ │
│  │ Observe │→ │  Think  │→ │  Act    │→ │  Reflect + Memory    │ │
│  └─────────┘  └─────────┘  └─────────┘  └──────────────────────┘ │
│                                                                    │
│  Tools: crawl_schemes | compute_eligibility | process_document     │
│         trigger_application | send_notification | generate_pdf     │
│                                                                    │
│  Memory: Redis (short-term) + PostgreSQL (long-term)              │
│  LLM: OpenAI GPT-4o (reasoning + explanation)                      │
│  Embeddings: text-embedding-3-small → Qdrant                      │
└────────────────────────────────────────────────────────────────────┘
```

## Agent Reasoning Loop Detail

```
1. OBSERVE:  Load user profile + pending docs + active tasks + crawl age
2. THINK:    Decision tree → task priority queue
             - Crawl needed? → add crawl_schemes task
             - Eligibility stale? → add compute_eligibility task
             - Doc pending OCR? → add process_document task
             - All docs ready for scheme? → add trigger_application task
3. ACT:      Execute top-priority tool with retry (max 3)
4. REFLECT:  LLM generates human explanation for each action taken
5. MEMORY:   Write result to Redis (TTL 6h) + PostgreSQL (permanent)
6. NOTIFY:   Push notification to user if relevant outcome occurred
```

## Eligibility Engine Logic

```python
# Deterministic rule checks (fast, no LLM)
RULES = {
    "age_check":      lambda u, s: s.min_age <= u.age <= s.max_age,
    "income_check":   lambda u, s: u.income_range in s.eligible_income_ranges,
    "state_check":    lambda u, s: s.state in ["Central", u.state],
    "caste_check":    lambda u, s: not s.caste_required or u.caste in s.allowed_castes,
    "gender_check":   lambda u, s: not s.gender_specific or u.gender == s.target_gender,
    "farmer_check":   lambda u, s: not s.requires_farmer or u.occupation == "Farmer",
    "land_check":     lambda u, s: not s.requires_land or u.land_ownership,
    "aadhaar_check":  lambda u, s: not s.requires_aadhaar or u.has_aadhaar,
    "bank_check":     lambda u, s: not s.requires_bank or u.has_bank_account,
}

def score_eligibility(user, scheme) -> dict:
    matched = [k for k, fn in RULES.items() if fn(user, scheme)]
    score = int((len(matched) / len(RULES)) * 100)
    confidence = "High" if score >= 85 else "Medium" if score >= 65 else "Low"
    return {"score": score, "confidence": confidence, "matched_criteria": matched}
```

## Data Flow — Document Upload to Scheme Application

```
1. User uploads PDF/JPG →  POST /api/documents/upload
2. n8n Webhook triggered →  OCR pipeline starts
3. OCR.space API extracts text →  GPT-4o parses fields
4. Fields validated →  Document status = "verified"
5. Agent recomputes eligibility →  Scores updated
6. Agent checks all docs available for scheme →  Queue trigger_application
7. n8n Workflow 3 runs headless browser →  Form filled + submitted
8. Reference number captured →  Application status = "submitted"
9. Notification sent →  SMS/WhatsApp to user mobile
```

## Tech Stack Summary

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, Tailwind CSS, TypeScript, Recharts, Framer Motion |
| Backend | FastAPI (Python 3.11), Uvicorn |
| Database | PostgreSQL 16 |
| Vector DB | Qdrant (scheme semantic search) |
| Cache/Queue | Redis 7 |
| Automation | n8n (self-hosted) |
| OCR | OCR.space API + GPT-4o field extraction |
| LLM | OpenAI GPT-4o (reasoning, explanation, PDF generation) |
| Embeddings | text-embedding-3-small |
| Browser Auto | Playwright / Puppeteer |
| Container | Docker Compose |

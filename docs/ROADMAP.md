# MVP Roadmap — Sylithe Gov Agent

## Phase 1 · MVP (0–8 Weeks)

| Week | Milestone |
|---|---|
| 1–2 | Next.js dashboard UI + onboarding wizard live |
| 2–3 | PostgreSQL schema + FastAPI REST endpoints (users, schemes, applications) |
| 3–4 | Manual scheme data entry + eligibility rule engine (deterministic) |
| 4–5 | Document upload + OCR pipeline (n8n Workflow 2) |
| 5–6 | 5 central scheme auto-apply (PM-KISAN, e-SHRAM, PMJAY seeded) |
| 6–7 | Notifications: WhatsApp via Twilio, Email via SendGrid |
| 7–8 | Pilot: 50 users in Rajasthan, iterate on eligibility accuracy |

**MVP Tech**: Next.js + FastAPI + PostgreSQL + n8n + OCR.space  
**MVP Goal**: 50 citizens enrolled, 3+ schemes applied per citizen, ≥80% eligibility accuracy

---

## Phase 2 · Scalability (Month 3–6)

| Feature | Detail |
|---|---|
| Scheme Crawler v2 | Auto-crawl MyScheme.gov.in, state portals via n8n Cron |
| Vector Search | Qdrant embeddings for semantic scheme discovery |
| LLM Reasoning | GPT-4o explanations for every eligibility decision |
| PDF Generator | Pre-filled application PDFs for non-automatable portals |
| Multi-state Expansion | Add 5 more states: Maharashtra, UP, Bihar, West Bengal, Odisha |
| Mobile App | React Native companion app with push notifications |
| Agent Confidence Tuning | Calibrate scoring using real application outcomes |
| Kubernetes Deploy | Scale backend horizontally; 10,000 concurrent users |

---

## Phase 3 · Future AI Upgrades (Month 6–18)

| Upgrade | Description |
|---|---|
| Fine-tuned Eligibility Model | Train on 10,000+ real eligibility decisions for higher accuracy |
| Multi-modal OCR | Self-hosted PaddleOCR / Tesseract for handwritten certificates |
| Scheme Recommendation Ranking | RLHF-based ranking model trained on application success rates |
| Voice Onboarding | Hindi/regional language voice input via Whisper for low-literacy users |
| Agentic Loop v2 | Full ReAct + MCTS planning for complex multi-step applications |
| Aadhaar eKYC Integration | Paperless identity verification via DigiLocker API |
| Bank Account Auto-linking | NPCI API integration for direct benefit transfer verification |
| Grievance AI | Autonomous follow-up agent for rejected/stalled applications |
| NGO Partner Portal | White-label platform for CSOs to onboard beneficiaries at scale |
| Multilingual UI | Hindi, Tamil, Bengali, Telugu, Kannada, Marathi dashboard |

---

## Scalability Architecture (Target 1M users)

```
Citizens → CDN (CloudFront) → Next.js (Vercel/K8s)
                                ↓
                  FastAPI (K8s, 10 replicas, HPA)
                  ↓               ↓           ↓
              PostgreSQL      Qdrant        Redis Cluster
              (RDS Aurora)   (3-node)      (ElastiCache)
                  ↓
              n8n (clustered, 5 workers)
                  ↓
         Playwright farm (20 browser workers)
```

**Cost estimate (1M users, steady state)**: ~$2,800/month on AWS

"""
Sylithe Gov Agent — FastAPI Backend
Main application entry point
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api import users, schemes, documents, applications, agent, n8n

app = FastAPI(
    title="Sylithe Gov Agent API",
    description="Backend for the autonomous Indian Government Scheme Fulfilment Agent",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router,        prefix="/api/users",        tags=["Users"])
app.include_router(schemes.router,      prefix="/api/schemes",      tags=["Schemes"])
app.include_router(documents.router,    prefix="/api/documents",    tags=["Documents"])
app.include_router(applications.router, prefix="/api/applications", tags=["Applications"])
app.include_router(agent.router,        prefix="/api/agent",        tags=["Agent"])
app.include_router(n8n.router,          prefix="/api/n8n",          tags=["n8n"])

@app.get("/health")
def health():
    return {"status": "ok", "service": "sylithe-gov-agent"}

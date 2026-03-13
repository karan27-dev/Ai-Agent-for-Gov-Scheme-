"""
Agent Planner — ReAct-style autonomous loop
Observe → Think → Plan → Act → Reflect → Memory
"""
from typing import Any
import json

# Tool registry
TOOLS = {
    "crawl_schemes": "Crawl government portals and index scheme data",
    "compute_eligibility": "Run eligibility rule engine for a user against all schemes",
    "process_document": "Trigger OCR pipeline for a document",
    "trigger_application": "Execute n8n automation workflow to submit application",
    "send_notification": "Send citizen notification via SMS/WhatsApp/email",
    "generate_pdf": "Generate pre-filled PDF for manual submission",
    "search_schemes": "Vector similarity search for relevant schemes",
    "get_user_profile": "Retrieve full citizen profile from database",
    "update_match_scores": "Persist updated scheme match scores",
}


class AgentPlanner:
    """
    Sylithe Government Scheme Agent Planner
    
    Architecture:
    - ReAct loop (Reason + Act)
    - Deterministic rule engine for eligibility checks
    - LLM for reasoning explanation and ambiguous eligibility
    - Redis for short-term memory / task state
    - PostgreSQL for long-term memory / results
    - Confidence scoring on every decision
    """

    def __init__(self, user_id: str):
        self.user_id = user_id
        self.memory: list[dict] = []
        self.task_graph: list[dict] = []
        self.max_retries = 3

    def observe(self) -> dict[str, Any]:
        """Step 1: Collect current state of the world."""
        return {
            "user_profile": self._get_user_profile(),
            "pending_docs": self._get_pending_docs(),
            "active_tasks": self._get_active_tasks(),
            "time_since_last_crawl": "6h",
        }

    def think(self, observation: dict) -> list[dict]:
        """Step 2: Reason about what tasks need to be done."""
        tasks = []
        profile = observation["user_profile"]

        # Decision tree (deterministic rules)
        if observation["time_since_last_crawl"] > "4h":
            tasks.append({ "tool": "crawl_schemes", "priority": 1, "reason": "Scheme data is stale" })

        if not profile.get("eligibility_computed_today"):
            tasks.append({ "tool": "compute_eligibility", "priority": 2, "reason": "Daily eligibility recompute needed" })

        for doc in observation["pending_docs"]:
            tasks.append({ "tool": "process_document", "priority": 3, "reason": f"OCR pending: {doc['type']}", "payload": doc })

        # Find schemes with all docs available — auto-apply
        ready_schemes = self._find_auto_apply_ready_schemes()
        for scheme in ready_schemes:
            tasks.append({ "tool": "trigger_application", "priority": 4, "reason": f"All docs ready for {scheme['name']}", "payload": scheme })

        return sorted(tasks, key=lambda t: t["priority"])

    def act(self, task: dict) -> dict:
        """Step 3: Execute a single tool call."""
        tool = task["tool"]
        payload = task.get("payload", {})
        retries = 0

        while retries < self.max_retries:
            try:
                result = self._call_tool(tool, payload)
                return { "tool": tool, "status": "success", "result": result, "confidence": self._score_confidence(result) }
            except Exception as e:
                retries += 1
                print(f"[AGENT] Tool {tool} failed (attempt {retries}): {e}")

        return { "tool": tool, "status": "failed", "error": "Max retries exceeded" }

    def reflect(self, result: dict) -> str:
        """Step 4: Generate human-readable reasoning about the action."""
        # In production: call LLM with result context
        return f"Executed {result['tool']} with {result['status']}. Confidence: {result.get('confidence', 'N/A')}."

    def run(self) -> list[dict]:
        """Full agent loop."""
        obs = self.observe()
        tasks = self.think(obs)
        results = []
        for task in tasks:
            result = self.act(task)
            narrative = self.reflect(result)
            self.memory.append({ "task": task, "result": result, "narrative": narrative })
            results.append(result)
        return results

    def _score_confidence(self, result: Any) -> str:
        """Assign confidence level to a tool result."""
        if isinstance(result, dict) and result.get("matched_criteria"):
            matched = len(result["matched_criteria"])
            if matched >= 4: return "High"
            if matched >= 2: return "Medium"
        return "Low"

    def _call_tool(self, tool: str, payload: dict) -> Any:
        """Dispatch tool call to correct handler (stub — connect to real implementations)."""
        handlers = {
            "crawl_schemes": self._tool_crawl_schemes,
            "compute_eligibility": self._tool_compute_eligibility,
            "process_document": self._tool_process_document,
            "trigger_application": self._tool_trigger_application,
        }
        handler = handlers.get(tool)
        if not handler:
            raise ValueError(f"Unknown tool: {tool}")
        return handler(payload)

    # ─── Tool stubs ────────────────────────────────────────────────────────────
    def _tool_crawl_schemes(self, _: dict) -> dict:
        return { "schemes_found": 1247, "new": 6, "updated": 12 }

    def _tool_compute_eligibility(self, _: dict) -> dict:
        return { "matches": 6, "scores_updated": True }

    def _tool_process_document(self, payload: dict) -> dict:
        return { "document_id": payload.get("id"), "ocr_fields": {}, "status": "ocr_processing" }

    def _tool_trigger_application(self, payload: dict) -> dict:
        return { "scheme_id": payload.get("scheme_id"), "submitted": True, "reference": "AUTO-12345" }

    # ─── DB helpers (stubs) ────────────────────────────────────────────────────
    def _get_user_profile(self) -> dict:
        return { "id": self.user_id, "eligibility_computed_today": False }

    def _get_pending_docs(self) -> list:
        return [{ "id": "d6", "type": "ration_card" }]

    def _get_active_tasks(self) -> list:
        return []

    def _find_auto_apply_ready_schemes(self) -> list:
        return [{ "scheme_id": "s6", "name": "e-SHRAM" }]

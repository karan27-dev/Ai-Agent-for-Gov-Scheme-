from fastapi import APIRouter, Body
from api.agent_agno import process_agent_query
from typing import Any, Dict

router = APIRouter()

@router.get("/")
def get_agent_status():
    return {"message": "Sylithe Qwen Agent Online"}

@router.post("/discover")
async def discover_schemes(payload: Dict[str, Any] = Body(...)):
    """
    Triggers real-time crawling and Qwen-powered eligibility analysis.
    """
    user_query = payload.get("query", "Find eligible schemes")
    result = await process_agent_query(user_query)
    return result

from fastapi import APIRouter

router = APIRouter()

@router.get("/")
def get_agent_status():
    return {"message": "Agent endpoint"}

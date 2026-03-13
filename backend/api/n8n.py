from fastapi import APIRouter

router = APIRouter()

@router.get("/")
def get_n8n_status():
    return {"message": "n8n endpoint"}

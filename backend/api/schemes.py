from fastapi import APIRouter

router = APIRouter()

@router.get("/")
def get_schemes():
    return {"message": "Schemes endpoint"}

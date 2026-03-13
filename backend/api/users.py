from fastapi import APIRouter, Body
from db.db_manager import get_user, update_user
from typing import Any, Dict

router = APIRouter()

@router.get("/me")
def get_me():
    user = get_user()
    if not user:
        return {"error": "User not found"}
    return user

@router.post("/profile")
def update_profile(profile: Dict[str, Any] = Body(...)):
    # Add an ID if not present
    if "id" not in profile:
        profile["id"] = "default_user"
    
    updated = update_user(profile)
    return updated

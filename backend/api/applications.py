from fastapi import APIRouter, Body
from db.db_manager import get_applications, add_application
from typing import Any, Dict
from datetime import datetime
import uuid

router = APIRouter()

@router.get("/")
def get_user_applications():
    return get_applications()

@router.post("/")
def submit_application(payload: Dict[str, Any] = Body(...)):
    # Payload expected to have schemeId, schemeName, etc.
    app_id = str(uuid.uuid4())
    new_app = {
        "id": app_id,
        "userId": "default_user",
        "schemeId": payload.get("schemeId"),
        "schemeName": payload.get("schemeName"),
        "status": "submitted",
        "submittedAt": datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat(),
        "referenceNumber": payload.get("referenceNumber", f"SY-{app_id[:8].upper()}"),
        "pdfUrl": None,
        "timeline": [
            { "id": str(uuid.uuid4()), "label": "Matched", "description": "Scheme matched by AI agent", "timestamp": datetime.now().isoformat(), "status": "done", "icon": "sparkles" },
            { "id": str(uuid.uuid4()), "label": "Application Submitted", "description": "Auto-submitted via portal automation", "timestamp": datetime.now().isoformat(), "status": "done", "icon": "send" },
            { "id": str(uuid.uuid4()), "label": "Under Review", "description": "Government office is reviewing application", "timestamp": "", "status": "active", "icon": "clock" },
        ]
    }
    return add_application(new_app)

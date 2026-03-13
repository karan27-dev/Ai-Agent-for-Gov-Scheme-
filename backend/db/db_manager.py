import json
import os
from pathlib import Path
from typing import Dict, Any, List

DB_PATH = Path(__file__).parent / "data.json"

def get_db():
    if not DB_PATH.exists():
        initial_data = {
            "users": {},
            "applications": []
        }
        with open(DB_PATH, "w") as f:
            json.dump(initial_data, f, indent=4)
    
    with open(DB_PATH, "r") as f:
        return json.load(f)

def save_db(data):
    with open(DB_PATH, "w") as f:
        json.dump(data, f, indent=4)

def get_user(user_id: str = "default_user"):
    db = get_db()
    return db["users"].get(user_id)

def update_user(user_data: Dict[str, Any], user_id: str = "default_user"):
    db = get_db()
    db["users"][user_id] = user_data
    save_db(db)
    return user_data

def get_applications(user_id: str = "default_user"):
    db = get_db()
    return [app for app in db["applications"] if app.get("userId") == user_id]

def add_application(app_data: Dict[str, Any]):
    db = get_db()
    db["applications"].append(app_data)
    save_db(db)
    return app_data

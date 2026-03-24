from fastapi import APIRouter, Depends
from ..dependencies import get_current_user

router = APIRouter(prefix="/users", tags=["users"])

@router.get("/")
def read_users():
    return [{"user_id": 1, "name": "User 1"}]

@router.get("/{user_id}")
def read_user(user_id: int):
    return {"user_id": user_id, "name": f"User {user_id}"}
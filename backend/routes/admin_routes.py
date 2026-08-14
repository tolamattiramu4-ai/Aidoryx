from fastapi import APIRouter, Depends, HTTPException
from firebase_admin_config import verify_firebase_token, verify_admin_user

router = APIRouter()


def get_admin_user(current_user: dict = Depends(verify_firebase_token)):
    return verify_admin_user(current_user)


@router.get("/dashboard")
def admin_dashboard(admin_user: dict = Depends(get_admin_user)):
    return {
        "success": True,
        "message": "Admin dashboard connected successfully",
        "admin": admin_user["email"],
        "data": {
            "total_users": 120,
            "total_complaints": 45,
            "pending_complaints": 18,
            "resolved_complaints": 27,
            "active_services": [
                "Firebase Authentication",
                "JWT Security",
                "Groq API",
                "OpenWeather API",
                "GraphHopper API",
                "Nearby Places"
            ]
        }
    }


@router.get("/users")
def get_all_users(admin_user: dict = Depends(get_admin_user)):
    return {
        "success": True,
        "message": "Users fetched successfully",
        "admin": admin_user["email"],
        "users": [
            {
                "id": 1,
                "name": "Ramu",
                "email": "ramu@example.com",
                "role": "citizen",
                "status": "active"
            },
            {
                "id": 2,
                "name": "Admin",
                "email": admin_user["email"],
                "role": "admin",
                "status": "active"
            }
        ]
    }


@router.get("/complaints")
def get_all_complaints(admin_user: dict = Depends(get_admin_user)):
    return {
        "success": True,
        "message": "Complaints fetched successfully",
        "admin": admin_user["email"],
        "complaints": [
            {
                "id": 1,
                "category": "Road Damage",
                "description": "Road is damaged near main road",
                "location": "Bengaluru",
                "status": "Pending"
            },
            {
                "id": 2,
                "category": "Street Light Issue",
                "description": "Street light not working",
                "location": "Mysuru",
                "status": "Resolved"
            }
        ]
    }


@router.put("/complaints/{complaint_id}/status")
def update_complaint_status(
    complaint_id: int,
    status: str,
    admin_user: dict = Depends(get_admin_user)
):
    allowed_status = ["Pending", "In Progress", "Resolved", "Rejected"]

    if status not in allowed_status:
        raise HTTPException(
            status_code=400,
            detail="Invalid status. Use Pending, In Progress, Resolved, or Rejected"
        )

    return {
        "success": True,
        "message": "Complaint status updated successfully",
        "complaint_id": complaint_id,
        "new_status": status,
        "updated_by": admin_user["email"]
    }


@router.get("/check")
def check_admin(admin_user: dict = Depends(get_admin_user)):
    return {
        "success": True,
        "message": "You are verified as admin",
        "admin_email": admin_user["email"]
    }
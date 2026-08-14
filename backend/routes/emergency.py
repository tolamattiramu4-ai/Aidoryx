from fastapi import APIRouter
from database import read_json_file

router = APIRouter()


@router.get("/")
def get_emergency_numbers():
    data = read_json_file("emergency_numbers.json")
    return {"emergency_numbers": data}


@router.get("/service/{service}")
def get_emergency_by_service(service: str):
    data = read_json_file("emergency_numbers.json")
    result = [
        item for item in data
        if item.get("service", "").lower() == service.lower()
    ]
    return {"emergency_numbers": result}
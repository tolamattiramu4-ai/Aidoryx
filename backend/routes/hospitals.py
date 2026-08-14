from fastapi import APIRouter
from database import read_json_file

router = APIRouter()


@router.get("/")
def get_hospitals():
    data = read_json_file("hospitals.json")
    return {"hospitals": data}


@router.get("/city/{city}")
def get_hospitals_by_city(city: str):
    data = read_json_file("hospitals.json")
    result = [
        item for item in data
        if item.get("city", "").lower() == city.lower()
    ]
    return {"hospitals": result}
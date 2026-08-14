from fastapi import APIRouter
from database import read_json_file

router = APIRouter()


@router.get("/")
def get_scholarships():
    data = read_json_file("scholarships.json")
    return {"scholarships": data}


@router.get("/level/{level}")
def get_scholarships_by_level(level: str):
    data = read_json_file("scholarships.json")
    result = [
        item for item in data
        if item.get("level", "").lower() == level.lower()
    ]
    return {"scholarships": result}
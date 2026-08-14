from fastapi import APIRouter
from database import read_json_file

router = APIRouter()


@router.get("/")
def get_skill_courses():
    data = read_json_file("skill_courses.json")
    return {"skill_courses": data}


@router.get("/category/{category}")
def get_courses_by_category(category: str):
    data = read_json_file("skill_courses.json")
    result = [
        item for item in data
        if item.get("category", "").lower() == category.lower()
    ]
    return {"skill_courses": result}
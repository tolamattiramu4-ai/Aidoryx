from fastapi import APIRouter
from database import read_json_file

router = APIRouter()


@router.get("/")
def get_schemes():
    data = read_json_file("government_schemes.json")
    return {"schemes": data}


@router.get("/category/{category}")
def get_schemes_by_category(category: str):
    data = read_json_file("government_schemes.json")
    result = [
        item for item in data
        if item.get("category", "").lower() == category.lower()
    ]
    return {"schemes": result}
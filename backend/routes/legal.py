from fastapi import APIRouter
from database import read_json_file

router = APIRouter()


@router.get("/")
def get_legal_helplines():
    data = read_json_file("legal_helplines.json")
    return {"legal_helplines": data}


@router.get("/category/{category}")
def get_legal_by_category(category: str):
    data = read_json_file("legal_helplines.json")
    result = [
        item for item in data
        if item.get("category", "").lower() == category.lower()
    ]
    return {"legal_helplines": result}
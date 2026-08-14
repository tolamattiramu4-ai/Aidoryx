from fastapi import APIRouter
from database import read_json_file

router = APIRouter()


@router.get("/")
def get_complaint_categories():
    data = read_json_file("complaint_categories.json")
    return {"complaint_categories": data}
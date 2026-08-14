from fastapi import APIRouter
from database import read_json_file

router = APIRouter()


@router.get("/")
def get_jobs():
    data = read_json_file("jobs.json")
    return {"jobs": data}


@router.get("/skill/{skill}")
def get_jobs_by_skill(skill: str):
    data = read_json_file("jobs.json")

    result = [
        item for item in data
        if skill.lower() in [s.lower() for s in item.get("skills", [])]
    ]

    return {"jobs": result}
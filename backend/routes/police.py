from fastapi import APIRouter
from database import read_json_file

router = APIRouter()


@router.get("/")
def get_police_stations():
    data = read_json_file("police_stations.json")
    return {"police_stations": data}


@router.get("/city/{city}")
def get_police_by_city(city: str):
    data = read_json_file("police_stations.json")
    result = [
        item for item in data
        if item.get("city", "").lower() == city.lower()
    ]
    return {"police_stations": result}
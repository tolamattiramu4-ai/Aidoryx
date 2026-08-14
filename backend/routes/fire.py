from fastapi import APIRouter
from database import read_json_file

router = APIRouter()


@router.get("/")
def get_fire_stations():
    data = read_json_file("fire_stations.json")
    return {"fire_stations": data}


@router.get("/city/{city}")
def get_fire_by_city(city: str):
    data = read_json_file("fire_stations.json")
    result = [
        item for item in data
        if item.get("city", "").lower() == city.lower()
    ]
    return {"fire_stations": result}
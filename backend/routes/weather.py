from fastapi import APIRouter
from database import read_json_file

router = APIRouter()


@router.get("/")
def get_weather_alerts():
    data = read_json_file("weather_alerts.json")
    return {"weather_alerts": data}


@router.get("/city/{city}")
def get_weather_by_city(city: str):
    data = read_json_file("weather_alerts.json")
    result = [
        item for item in data
        if item.get("city", "").lower() == city.lower()
    ]
    return {"weather_alerts": result}
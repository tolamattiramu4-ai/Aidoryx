import os
from datetime import datetime
from typing import Optional

import requests
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query, Depends
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI
from pydantic import BaseModel

from razorpay_routes import router as razorpay_router
from auth_middleware import verify_firebase_token


load_dotenv()

app = FastAPI(
    title="Aidoryx Backend API",
    description="Aidoryx / CivixAI 2030 Backend with Firebase JWT Security, Admin Panel, AI Guidance, Weather, Complaints, and Razorpay",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "https://civix-ai-ddc87.web.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(razorpay_router)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY")

groq_client = None

if GROQ_API_KEY:
    groq_client = OpenAI(
        api_key=GROQ_API_KEY,
        base_url="https://api.groq.com/openai/v1",
    )


ADMIN_EMAILS = [
    "tolamattiramu36@gmail.com",
    "tolamattiramu4@gmail.com",
]


class AIRequest(BaseModel):
    question: Optional[str] = None
    message: Optional[str] = None
    query: Optional[str] = None


class ComplaintRequest(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None


class ComplaintStatusUpdate(BaseModel):
    status: str


def get_verified_user(current_user):
    decoded_token = current_user.get("decoded_token", {})
    email_verified = decoded_token.get("email_verified", False)

    if not email_verified:
        raise HTTPException(
            status_code=403,
            detail="Email not verified. Please verify your email before accessing this feature.",
        )

    return current_user


def get_admin_user(current_user=Depends(verify_firebase_token)):
    verified_user = get_verified_user(current_user)
    user_email = verified_user.get("email")

    if not user_email:
        raise HTTPException(
            status_code=401,
            detail="Email not found in Firebase token.",
        )

    if user_email not in ADMIN_EMAILS:
        raise HTTPException(
            status_code=403,
            detail="Access denied. Admin only.",
        )

    return verified_user


@app.get("/")
def home():
    return {
        "message": "Aidoryx Backend Running Successfully",
        "status": "OK",
        "groq_key_loaded": bool(GROQ_API_KEY),
        "openweather_key_loaded": bool(OPENWEATHER_API_KEY),
        "swagger_docs": "/docs",
        "public_routes": [
            "/",
            "/api/health",
            "/ai-guidance?query=your_question",
            "/api/ai-guidance?query=your_question",
            "/ai/guidance",
            "/api/ai/guidance",
            "/weather?city=bangalore",
            "/api/weather?city=bangalore",
            "/weather/live?lat=12.9716&lon=77.5946",
            "/api/weather/live?lat=12.9716&lon=77.5946",
        ],
        "protected_routes": [
            "/protected",
            "/api/protected",
            "/schemes",
            "/api/schemes",
            "/jobs",
            "/api/jobs",
            "/legal",
            "/api/legal",
            "/emergency",
            "/api/emergency",
            "/complaints",
            "/api/complaints",
        ],
        "admin_routes": [
            "/api/admin/check",
            "/api/admin/dashboard",
            "/api/admin/users",
            "/api/admin/complaints",
            "/api/admin/complaints/{complaint_id}/status",
            "/api/admin/services",
        ],
    }


@app.get("/api/health")
def health_check():
    return {
        "success": True,
        "message": "Aidoryx backend is healthy",
        "status": "running",
        "time": datetime.now().isoformat(),
    }


@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    return {}


def build_protected_response(current_user):
    verified_user = get_verified_user(current_user)

    return {
        "success": True,
        "message": "JWT verified successfully. Email is verified.",
        "uid": verified_user.get("uid"),
        "email": verified_user.get("email"),
    }


@app.get("/protected", tags=["JWT Security"])
def protected_route(current_user=Depends(verify_firebase_token)):
    return build_protected_response(current_user)


@app.get("/api/protected", tags=["JWT Security"])
def api_protected_route(current_user=Depends(verify_firebase_token)):
    return build_protected_response(current_user)


@app.get("/api/admin/check", tags=["Admin"])
def check_admin(admin_user=Depends(get_admin_user)):
    return {
        "success": True,
        "message": "Admin verified successfully.",
        "admin_email": admin_user.get("email"),
        "uid": admin_user.get("uid"),
    }


@app.get("/api/admin/dashboard", tags=["Admin"])
def admin_dashboard(admin_user=Depends(get_admin_user)):
    return {
        "success": True,
        "message": "Admin dashboard connected successfully.",
        "admin": admin_user.get("email"),
        "data": {
            "total_users": 120,
            "total_complaints": 45,
            "pending_complaints": 18,
            "in_progress_complaints": 7,
            "resolved_complaints": 20,
            "rejected_complaints": 0,
            "active_services": [
                "Firebase Authentication",
                "Firebase JWT Security",
                "Admin Email Authorization",
                "Groq AI Guidance",
                "OpenWeather API",
                "Razorpay Payment Gateway",
                "Complaints System",
                "Government Schemes",
                "Jobs Guidance",
                "Legal Awareness",
                "Emergency Guidance",
            ],
        },
    }


@app.get("/api/admin/users", tags=["Admin"])
def get_all_users(admin_user=Depends(get_admin_user)):
    return {
        "success": True,
        "message": "Users fetched successfully.",
        "admin": admin_user.get("email"),
        "users": [
            {
                "id": 1,
                "name": "Ramu Shreeshail Tolamatti",
                "email": admin_user.get("email"),
                "role": "admin",
                "emailVerified": True,
                "status": "Active",
            },
            {
                "id": 2,
                "name": "Citizen User",
                "email": "citizen@example.com",
                "role": "citizen",
                "emailVerified": True,
                "status": "Active",
            },
            {
                "id": 3,
                "name": "Demo User",
                "email": "demo@example.com",
                "role": "citizen",
                "emailVerified": False,
                "status": "Pending Verification",
            },
        ],
    }


@app.get("/api/admin/complaints", tags=["Admin"])
def get_all_complaints(admin_user=Depends(get_admin_user)):
    return {
        "success": True,
        "message": "Complaints fetched successfully.",
        "admin": admin_user.get("email"),
        "complaints": [
            {
                "id": 1,
                "name": "Citizen One",
                "phone": "9876543210",
                "category": "Road Damage",
                "description": "Road is damaged near the main road.",
                "location": "Bengaluru",
                "status": "Pending",
                "submittedAt": datetime.now().isoformat(),
            },
            {
                "id": 2,
                "name": "Citizen Two",
                "phone": "9876500000",
                "category": "Street Light Issue",
                "description": "Street light is not working.",
                "location": "Mysuru",
                "status": "In Progress",
                "submittedAt": datetime.now().isoformat(),
            },
            {
                "id": 3,
                "name": "Citizen Three",
                "phone": "9876511111",
                "category": "Garbage Issue",
                "description": "Garbage not collected for many days.",
                "location": "Hubballi",
                "status": "Resolved",
                "submittedAt": datetime.now().isoformat(),
            },
        ],
    }


@app.put("/api/admin/complaints/{complaint_id}/status", tags=["Admin"])
def update_complaint_status(
    complaint_id: int,
    request: ComplaintStatusUpdate,
    admin_user=Depends(get_admin_user),
):
    allowed_statuses = ["Pending", "In Progress", "Resolved", "Rejected"]

    if request.status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid status. Use Pending, In Progress, Resolved, or Rejected.",
        )

    return {
        "success": True,
        "message": "Complaint status updated successfully.",
        "complaint_id": complaint_id,
        "new_status": request.status,
        "updated_by": admin_user.get("email"),
        "updated_at": datetime.now().isoformat(),
    }


@app.get("/api/admin/services", tags=["Admin"])
def admin_services(admin_user=Depends(get_admin_user)):
    return {
        "success": True,
        "message": "Connected services fetched successfully.",
        "admin": admin_user.get("email"),
        "services": [
            {
                "name": "Firebase Authentication",
                "status": "Connected",
                "type": "Authentication",
            },
            {
                "name": "JWT Security",
                "status": "Active",
                "type": "Security",
            },
            {
                "name": "Groq API",
                "status": "Connected" if GROQ_API_KEY else "Missing API Key",
                "type": "AI",
            },
            {
                "name": "OpenWeather API",
                "status": "Connected" if OPENWEATHER_API_KEY else "Missing API Key",
                "type": "Weather",
            },
            {
                "name": "Razorpay",
                "status": "Router Loaded",
                "type": "Payment",
            },
        ],
    }


def generate_ai_answer(user_question: str):
    if not user_question or not user_question.strip():
        return {
            "success": False,
            "answer": "Please ask me a question.",
        }

    if not GROQ_API_KEY or groq_client is None:
        return {
            "success": False,
            "answer": "GROQ_API_KEY is missing in backend .env file.",
        }

    try:
        response = groq_client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {
                    "role": "system",
                    "content": """
You are Aidoryx, a helpful AI assistant for citizens.

Help users with:
- government schemes
- scholarships
- jobs and skills
- hospitals and pharmacies
- police stations
- fire stations
- emergency help
- legal awareness
- civic complaints
- weather guidance
- nearby public services
- private sector services

Rules:
- Reply in simple English.
- Keep the answer practical and useful.
- For emergencies in India, mention 112 when suitable.
- Do not give fake official links.
- If unsure, guide the user to official portals or local authorities.
""",
                },
                {
                    "role": "user",
                    "content": user_question,
                },
            ],
            temperature=0.6,
            max_tokens=650,
        )

        ai_answer = response.choices[0].message.content

        return {
            "success": True,
            "answer": ai_answer,
        }

    except Exception as e:
        return {
            "success": False,
            "answer": f"AI generation failed: {str(e)}",
        }


def build_secured_ai_response(user_question: str, current_user):
    verified_user = get_verified_user(current_user)
    result = generate_ai_answer(user_question)

    return {
        **result,
        "secured": True,
        "userId": verified_user.get("uid"),
        "email": verified_user.get("email"),
    }


@app.post("/ai/guidance", tags=["AI Guidance"])
def civix_voice_ai(request: AIRequest):
    user_question = request.question or request.message or request.query
    return generate_ai_answer(user_question)


@app.post("/api/ai/guidance", tags=["AI Guidance"])
def api_civix_voice_ai(request: AIRequest):
    user_question = request.question or request.message or request.query
    return generate_ai_answer(user_question)


@app.get("/ai-guidance", tags=["AI Guidance"])
def ai_guidance_get(query: str = Query(...)):
    return generate_ai_answer(query)


@app.get("/api/ai-guidance", tags=["AI Guidance"])
def api_ai_guidance_get(query: str = Query(...)):
    return generate_ai_answer(query)


def build_scheme_response(need: str, current_user):
    verified_user = get_verified_user(current_user)

    prompt = f"""
Suggest useful Indian government schemes for this citizen need: {need}.

Give response in this format:
1. Scheme Name
2. Eligibility
3. Benefits
4. Required Documents
5. How to Apply
6. Official Portal Name
"""

    result = generate_ai_answer(prompt)

    return {
        **result,
        "secured": True,
        "userId": verified_user.get("uid"),
        "email": verified_user.get("email"),
    }


@app.get("/schemes", tags=["Schemes"])
def schemes(
    need: str = Query(...),
    current_user=Depends(verify_firebase_token),
):
    return build_scheme_response(need, current_user)


@app.get("/api/schemes", tags=["Schemes"])
def api_schemes(
    need: str = Query(...),
    current_user=Depends(verify_firebase_token),
):
    return build_scheme_response(need, current_user)


def build_jobs_response(skill: str, current_user):
    verified_user = get_verified_user(current_user)

    prompt = f"""
Give career guidance for this skill or interest: {skill}.

Give response in this format:
1. Suitable Job Roles
2. Skills to Learn
3. 3-Month Roadmap
4. Project Ideas
5. Resume Tips
6. Useful Platforms
"""

    result = generate_ai_answer(prompt)

    return {
        **result,
        "secured": True,
        "userId": verified_user.get("uid"),
        "email": verified_user.get("email"),
    }


@app.get("/jobs", tags=["Jobs"])
def jobs(
    skill: str = Query(...),
    current_user=Depends(verify_firebase_token),
):
    return build_jobs_response(skill, current_user)


@app.get("/api/jobs", tags=["Jobs"])
def api_jobs(
    skill: str = Query(...),
    current_user=Depends(verify_firebase_token),
):
    return build_jobs_response(skill, current_user)


def build_legal_response(issue: str, current_user):
    verified_user = get_verified_user(current_user)

    prompt = f"""
Give simple legal awareness guidance in India for this issue: {issue}.

Important:
- Do not act as a lawyer.
- Give general legal awareness only.
- Suggest contacting legal aid, police, court, or official authority where needed.

Give response in this format:
1. Problem Summary
2. Basic Legal Awareness
3. Documents to Collect
4. Safe Next Steps
5. Whom to Contact
6. Important Caution
"""

    result = generate_ai_answer(prompt)

    return {
        **result,
        "secured": True,
        "userId": verified_user.get("uid"),
        "email": verified_user.get("email"),
    }


@app.get("/legal", tags=["Legal"])
def legal(
    issue: str = Query(...),
    current_user=Depends(verify_firebase_token),
):
    return build_legal_response(issue, current_user)


@app.get("/api/legal", tags=["Legal"])
def api_legal(
    issue: str = Query(...),
    current_user=Depends(verify_firebase_token),
):
    return build_legal_response(issue, current_user)


def build_emergency_response(issue: str, current_user):
    verified_user = get_verified_user(current_user)

    prompt = f"""
Give emergency guidance for this situation: {issue}.

Important:
- If life-threatening, tell user to call official emergency services immediately.
- Give safe, simple, urgent steps.

Include Indian emergency numbers:
112 - National Emergency
108 - Ambulance
101 - Fire
100 - Police

Give response in this format:
1. Immediate Action
2. Emergency Number to Call
3. Safety Steps
4. What Not to Do
5. Nearby Help Suggestion
"""

    result = generate_ai_answer(prompt)

    return {
        **result,
        "secured": True,
        "userId": verified_user.get("uid"),
        "email": verified_user.get("email"),
    }


@app.get("/emergency", tags=["Emergency"])
def emergency(
    issue: str = Query(...),
    current_user=Depends(verify_firebase_token),
):
    return build_emergency_response(issue, current_user)


@app.get("/api/emergency", tags=["Emergency"])
def api_emergency(
    issue: str = Query(...),
    current_user=Depends(verify_firebase_token),
):
    return build_emergency_response(issue, current_user)


def build_complaint_response(complaint: ComplaintRequest, current_user):
    verified_user = get_verified_user(current_user)

    complaint_data = {
        "userId": verified_user.get("uid"),
        "email": verified_user.get("email"),
        "name": complaint.name,
        "phone": complaint.phone,
        "location": complaint.location,
        "category": complaint.category,
        "description": complaint.description,
        "status": "Pending",
        "submittedAt": datetime.now().isoformat(),
    }

    return {
        "success": True,
        "message": "Complaint submitted securely.",
        "complaint": complaint_data,
    }


@app.post("/complaints", tags=["Complaints"])
def submit_complaint(
    complaint: ComplaintRequest,
    current_user=Depends(verify_firebase_token),
):
    return build_complaint_response(complaint, current_user)


@app.post("/api/complaints", tags=["Complaints"])
def api_submit_complaint(
    complaint: ComplaintRequest,
    current_user=Depends(verify_firebase_token),
):
    return build_complaint_response(complaint, current_user)


def format_weather_time(timestamp):
    try:
        if not timestamp:
            return "N/A"

        return datetime.fromtimestamp(timestamp).strftime("%I:%M %p")
    except Exception:
        return "N/A"


def build_current_weather(data):
    main_data = data.get("main", {})
    weather_data = data.get("weather", [{}])
    wind_data = data.get("wind", {})
    cloud_data = data.get("clouds", {})
    sys_data = data.get("sys", {})
    coord_data = data.get("coord", {})

    lat = coord_data.get("lat")
    lon = coord_data.get("lon")

    return {
        "success": True,
        "city": data.get("name", "N/A"),
        "country": sys_data.get("country", "N/A"),
        "temperature": main_data.get("temp", "N/A"),
        "feels_like": main_data.get("feels_like", "N/A"),
        "humidity": main_data.get("humidity", "N/A"),
        "pressure": main_data.get("pressure", "N/A"),
        "condition": weather_data[0].get("description", "N/A") if weather_data else "N/A",
        "main_condition": weather_data[0].get("main", "N/A") if weather_data else "N/A",
        "icon": weather_data[0].get("icon", "01d") if weather_data else "01d",
        "wind_speed": wind_data.get("speed", "N/A"),
        "wind_degree": wind_data.get("deg", "N/A"),
        "clouds": cloud_data.get("all", "N/A"),
        "visibility": round(data.get("visibility", 0) / 1000, 1)
        if data.get("visibility")
        else "N/A",
        "sunrise": format_weather_time(sys_data.get("sunrise")),
        "sunset": format_weather_time(sys_data.get("sunset")),
        "lat": lat,
        "lon": lon,
        "google_maps": f"https://www.google.com/maps?q={lat},{lon}" if lat and lon else None,
        "openstreetmap": (
            f"https://www.openstreetmap.org/?mlat={lat}&mlon={lon}#map=14/{lat}/{lon}"
            if lat and lon
            else None
        ),
    }


def get_air_quality(lat, lon):
    if not lat or not lon:
        return None

    try:
        url = "https://api.openweathermap.org/data/2.5/air_pollution"

        params = {
            "lat": lat,
            "lon": lon,
            "appid": OPENWEATHER_API_KEY,
        }

        response = requests.get(url, params=params, timeout=15)
        data = response.json()

        if response.status_code != 200:
            return None

        item = data.get("list", [{}])[0]
        components = item.get("components", {})

        return {
            "aqi": item.get("main", {}).get("aqi", "N/A"),
            "co": components.get("co", "N/A"),
            "no": components.get("no", "N/A"),
            "no2": components.get("no2", "N/A"),
            "o3": components.get("o3", "N/A"),
            "so2": components.get("so2", "N/A"),
            "pm2_5": components.get("pm2_5", "N/A"),
            "pm10": components.get("pm10", "N/A"),
            "nh3": components.get("nh3", "N/A"),
        }

    except Exception:
        return None


def build_forecast_items(data):
    forecast = []
    used_dates = set()

    for item in data.get("list", []):
        dt_txt = item.get("dt_txt", "")

        if not dt_txt or " " not in dt_txt:
            continue

        date_part, time_part = dt_txt.split(" ")

        if date_part not in used_dates and time_part in ["12:00:00", "15:00:00"]:
            used_dates.add(date_part)

            main_data = item.get("main", {})
            weather_data = item.get("weather", [{}])
            wind_data = item.get("wind", {})
            cloud_data = item.get("clouds", {})

            forecast.append(
                {
                    "date": datetime.strptime(date_part, "%Y-%m-%d").strftime("%d %b"),
                    "temperature": main_data.get("temp", "N/A"),
                    "feels_like": main_data.get("feels_like", "N/A"),
                    "humidity": main_data.get("humidity", "N/A"),
                    "pressure": main_data.get("pressure", "N/A"),
                    "condition": weather_data[0].get("description", "N/A")
                    if weather_data
                    else "N/A",
                    "icon": weather_data[0].get("icon", "01d")
                    if weather_data
                    else "01d",
                    "wind_speed": wind_data.get("speed", "N/A"),
                    "clouds": cloud_data.get("all", "N/A"),
                }
            )

    return forecast[:5]


def get_forecast_by_city(city):
    try:
        url = "https://api.openweathermap.org/data/2.5/forecast"

        params = {
            "q": city.strip(),
            "appid": OPENWEATHER_API_KEY,
            "units": "metric",
        }

        response = requests.get(url, params=params, timeout=15)
        data = response.json()

        if response.status_code != 200:
            return []

        return build_forecast_items(data)

    except Exception:
        return []


def get_forecast_by_location(lat, lon):
    try:
        url = "https://api.openweathermap.org/data/2.5/forecast"

        params = {
            "lat": lat,
            "lon": lon,
            "appid": OPENWEATHER_API_KEY,
            "units": "metric",
        }

        response = requests.get(url, params=params, timeout=15)
        data = response.json()

        if response.status_code != 200:
            return []

        return build_forecast_items(data)

    except Exception:
        return []


def build_weather_by_city(city: str):
    if not city or not city.strip():
        raise HTTPException(status_code=400, detail="City name is required.")

    if not OPENWEATHER_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="OPENWEATHER_API_KEY is missing in backend .env file.",
        )

    try:
        url = "https://api.openweathermap.org/data/2.5/weather"

        params = {
            "q": city.strip(),
            "appid": OPENWEATHER_API_KEY,
            "units": "metric",
        }

        response = requests.get(url, params=params, timeout=15)
        data = response.json()

        if response.status_code != 200:
            raise HTTPException(
                status_code=404,
                detail=data.get("message", "Weather data not found."),
            )

        current = build_current_weather(data)

        lat = current.get("lat")
        lon = current.get("lon")

        return {
            "success": True,
            "current": current,
            "forecast": get_forecast_by_city(city),
            "air_quality": get_air_quality(lat, lon),
        }

    except HTTPException:
        raise

    except requests.exceptions.RequestException as e:
        raise HTTPException(
            status_code=500,
            detail=f"Weather API request failed: {str(e)}",
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Weather API error: {str(e)}",
        )


@app.get("/weather", tags=["Weather"])
def get_weather(city: str = Query(...)):
    return build_weather_by_city(city)


@app.get("/api/weather", tags=["Weather"])
def api_get_weather(city: str = Query(...)):
    return build_weather_by_city(city)


def build_weather_live(lat: float, lon: float):
    if not OPENWEATHER_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="OPENWEATHER_API_KEY is missing in backend .env file.",
        )

    try:
        url = "https://api.openweathermap.org/data/2.5/weather"

        params = {
            "lat": lat,
            "lon": lon,
            "appid": OPENWEATHER_API_KEY,
            "units": "metric",
        }

        response = requests.get(url, params=params, timeout=15)
        data = response.json()

        if response.status_code != 200:
            raise HTTPException(
                status_code=404,
                detail=data.get("message", "Live weather data not found."),
            )

        current = build_current_weather(data)

        current["gps_lat"] = lat
        current["gps_lon"] = lon
        current["google_maps"] = f"https://www.google.com/maps?q={lat},{lon}"
        current["openstreetmap"] = (
            f"https://www.openstreetmap.org/?mlat={lat}&mlon={lon}#map=18/{lat}/{lon}"
        )

        return {
            "success": True,
            "current": current,
            "forecast": get_forecast_by_location(lat, lon),
            "air_quality": get_air_quality(lat, lon),
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Live weather API error: {str(e)}",
        )


@app.get("/weather/live", tags=["Weather"])
def get_weather_live(lat: float = Query(...), lon: float = Query(...)):
    return build_weather_live(lat, lon)


@app.get("/api/weather/live", tags=["Weather"])
def api_get_weather_live(lat: float = Query(...), lon: float = Query(...)):
    return build_weather_live(lat, lon)
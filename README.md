# 🚀 Aidoryx

## AI-Powered Intelligent Automation Platform for Smart Citizen Services

Aidoryx is an AI-powered intelligent citizen assistance platform designed to simplify access to civic, government, emergency, and essential services through a unified digital platform.

It combines **Artificial Intelligence, Machine Learning, Natural Language Processing, GIS, cloud technologies, and intelligent automation** to understand citizen requests, provide relevant information, verify AI-generated responses, and guide users toward appropriate services.

---

## 🎯 Problem

Citizens often need to navigate multiple websites, applications, departments, and service channels to access government services, report civic problems, discover welfare schemes, and obtain emergency assistance.

This fragmented ecosystem can lead to:

* Difficulty finding the correct service
* Time-consuming manual processes
* Lack of reliable and understandable information
* Language barriers
* Difficulty locating nearby essential services
* Delays in reporting civic problems
* Unreliable AI-generated information

Aidoryx aims to address these challenges through a unified, intelligent, and location-aware platform.

---

## 💡 Proposed Solution

Aidoryx acts as an intelligent interface between citizens and digital public services.

The platform can:

1. Understand citizen requests using AI and NLP.
2. Identify relevant services and information.
3. Retrieve information from multiple sources.
4. Verify AI-generated responses using multiple AI models.
5. Provide multilingual assistance.
6. Locate nearby essential services using GIS.
7. Support civic complaint reporting.
8. Help users discover government schemes.
9. Provide emergency assistance and location-aware guidance.
10. Automate parts of the citizen-service journey.

### Core Workflow

```text
Citizen Request
      ↓
AI / NLP Understanding
      ↓
Intent & Context Detection
      ↓
Information Retrieval
      ↓
Multi-Model AI Verification
      ↓
GIS / Location Intelligence
      ↓
Personalized Guidance
      ↓
Service / Complaint / Emergency Action
```

---

## ✨ Key Features

### 🤖 AI Citizen Assistant

Natural-language AI assistance for understanding citizen questions and service requirements.

### 🌐 Multilingual Assistance

Enables citizens to interact with the platform in multiple languages.

### 🛡️ Multi-Model AI Verification

Uses multiple AI models or information sources to improve response reliability and reduce AI hallucinations.

### 📍 GIS-Based Nearby Services

Helps users identify nearby:

* Hospitals
* Police stations
* Government offices
* Emergency facilities
* Other essential services

### 📝 Civic Complaint Management

Supports reporting of civic issues such as:

* Road damage
* Garbage
* Water-related problems
* Electricity-related problems

### 🚨 Emergency Assistance

Provides quick access to emergency-related guidance and location-aware services.

### 🏛️ Government Scheme Discovery

Helps citizens identify potentially relevant government schemes and understand available information.

### 🔐 Secure Authentication

Designed with authentication and controlled access to protect user information.

---

## 🧠 Innovation

Aidoryx goes beyond a conventional chatbot.

Its intelligent automation workflow is:

> **Understand → Retrieve → Verify → Locate → Guide → Automate**

The platform combines AI with multiple information sources and GIS-based intelligence to provide more contextual and actionable assistance.

---

## 🏗️ Technology Stack

### Frontend

* React
* Vite
* JavaScript
* HTML
* CSS

### Backend

* Python
* FastAPI
* REST APIs

### AI / ML

* Artificial Intelligence
* Machine Learning
* Deep Learning
* Generative AI
* Natural Language Processing
* Multi-Model AI Verification

### Database / Cloud

* Firebase
* Cloud Services

### Maps & GIS

* OpenStreetMap
* Leaflet
* Location-based services

### Security

* Authentication
* JWT
* Secure API access

### External APIs

* Weather services
* Routing/location services
* AI model APIs

---

## 📊 System Architecture

```text
                 ┌─────────────────────┐
                 │      CITIZEN        │
                 └──────────┬──────────┘
                            ↓
                 ┌─────────────────────┐
                 │   React / Vite UI   │
                 └──────────┬──────────┘
                            ↓
                 ┌─────────────────────┐
                 │    FastAPI Backend  │
                 └──────────┬──────────┘
                            ↓
          ┌─────────────────┼─────────────────┐
          ↓                 ↓                 ↓
     AI / NLP          GIS Services      Firebase
          ↓                 ↓                 ↓
   AI Verification    Nearby Services    User Data
          └─────────────────┼─────────────────┘
                            ↓
                 ┌─────────────────────┐
                 │ Intelligent Service │
                 │ Guidance / Action   │
                 └─────────────────────┘
```

---

## 🖥️ Prototype Status

**Current Stage: Working Prototype**

Aidoryx is currently implemented as a functional local prototype and can be run on a development environment using the frontend and FastAPI backend.

---

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/tolamattiramu4-ai/Aidoryx.git
cd Aidoryx
```

### 2. Backend Setup

Create/activate the Python virtual environment:

```bash
python -m venv .venv
```

Windows:

```bash
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r backend/requirements.txt
```

Start FastAPI:

```bash
uvicorn main:app --reload
```

> The exact FastAPI command may differ depending on the location of `main.py`.

Backend:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The Vite development server will provide the local frontend URL.

---

## 🔑 Environment Variables

Do **not** commit API keys or private credentials to GitHub.

Create a local `.env` file containing the required API credentials.

Example:

```env
GEMINI_API_KEY=your_api_key_here
FIREBASE_API_KEY=your_api_key_here
WEATHER_API_KEY=your_api_key_here
```

Use `.env.example` for sharing the required variable names without exposing actual secrets.

---

## 🎯 SIH 2026

**Event:** Smart India Hackathon 2026

**Theme:** Smart Automation

**Category:** Software

**Project:** Aidoryx

### SIH Concept

> **An AI-powered intelligent automation platform that understands citizen requests, retrieves and verifies information, uses location intelligence, and guides citizens toward the right service or action.**

---

## 🌍 Expected Impact

Aidoryx aims to:

* Improve accessibility to public services
* Reduce the complexity of navigating multiple platforms
* Save citizens' time and effort
* Improve civic issue reporting
* Provide multilingual digital assistance
* Support faster access to emergency facilities
* Improve trust in AI-assisted citizen services
* Enable scalable digital citizen assistance

---

## 🔮 Future Scope

Future versions of Aidoryx can include:

* Advanced AI agents for automated service workflows
* Integration with additional government services
* Real-time complaint tracking
* Voice-first citizen interaction
* More Indian regional languages
* Advanced AI fact verification
* Cloud-scale deployment
* Predictive civic analytics
* Smart-city data integration
* Automated department/service routing

---

## 👨‍💻 Project

**Aidoryx – AI-Powered Intelligent Automation Platform for Smart Citizen Services**

**GitHub Repository:**
https://github.com/tolamattiramu4-ai/Aidoryx

---

## 📄 License

This project is currently developed as an academic and hackathon prototype.

---

## ⭐ Support

If you find Aidoryx interesting, consider giving the repository a ⭐ on GitHub.

**Built for Smart India Hackathon 2026 🚀**


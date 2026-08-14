import os
import tempfile
import requests
from fastapi import APIRouter, UploadFile, File
from fastapi.responses import Response, JSONResponse
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

router = APIRouter()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
ELEVENLABS_API_KEY = os.getenv("ELEVENLABS_API_KEY")

client = Groq(api_key=GROQ_API_KEY)

ASSISTANT_NAME = "Civix Voice"

# Good default ElevenLabs voice.
# You can change this later from ElevenLabs Voice Library.
ELEVENLABS_VOICE_ID = "21m00Tcm4TlvDq8ikWAM"


@router.get("/voice-chat-test")
def voice_chat_test():
    return {
        "status": "working",
        "message": "Civix Voice backend route is connected"
    }


@router.post("/voice-chat")
async def voice_chat(audio: UploadFile = File(...)):
    temp_audio_path = None

    try:
        if not GROQ_API_KEY:
            return JSONResponse(
                status_code=500,
                content={"error": "GROQ_API_KEY missing in backend .env"}
            )

        if not ELEVENLABS_API_KEY:
            return JSONResponse(
                status_code=500,
                content={"error": "ELEVENLABS_API_KEY missing in backend .env"}
            )

        suffix = ".webm"
        if audio.filename and "." in audio.filename:
            suffix = "." + audio.filename.split(".")[-1]

        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_audio:
            temp_audio.write(await audio.read())
            temp_audio_path = temp_audio.name

        # 1. Convert user voice to text using Groq Whisper
        with open(temp_audio_path, "rb") as audio_file:
            transcription = client.audio.transcriptions.create(
                file=audio_file,
                model="whisper-large-v3",
                language="en",
                response_format="json",
                temperature=0,
            )

        user_text = transcription.text.strip()

        if not user_text:
            user_text = "hello"

        # 2. Generate accurate answer using Groq Llama
        chat_completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": f"""
You are {ASSISTANT_NAME}, a next-level human-like voice assistant inside CivixAI.

Your purpose:
Help citizens with government schemes, jobs, skills, legal awareness, emergency support,
hospitals, police stations, fire stations, weather, maps, and civic complaints.

Important rules:
1. Answer accurately and clearly.
2. Keep the response short because it will be spoken aloud.
3. If the user says only one word, understand the intention:
   - "hello" means greet and ask how you can help.
   - "schemes" means ask what type of scheme they need.
   - "jobs" means ask about their education or skills.
   - "emergency" means say: "Please call 112 immediately" and ask what happened.
4. If the user mentions danger, accident, fire, violence, medical emergency, harassment, or urgent help,
   first say: "Please call 112 immediately."
5. Do not invent fake phone numbers, fake government rules, or fake scheme benefits.
6. Mention official portals when useful:
   myScheme, National Scholarship Portal, National Career Service, Skill India Digital,
   cybercrime.gov.in, NALSA, and eCourts.
7. Speak naturally like a helpful human assistant.
8. Maximum answer length: 4 to 6 short sentences.
"""
                },
                {
                    "role": "user",
                    "content": user_text
                }
            ],
            temperature=0.2,
            max_tokens=260,
        )

        ai_text = chat_completion.choices[0].message.content.strip()

        # 3. Convert answer to human-like voice using ElevenLabs
        elevenlabs_url = (
            f"https://api.elevenlabs.io/v1/text-to-speech/"
            f"{ELEVENLABS_VOICE_ID}"
        )

        elevenlabs_payload = {
            "text": ai_text,
            "model_id": "eleven_multilingual_v2",
            "voice_settings": {
                "stability": 0.45,
                "similarity_boost": 0.85,
                "style": 0.35,
                "use_speaker_boost": True
            }
        }

        elevenlabs_headers = {
            "xi-api-key": ELEVENLABS_API_KEY,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg"
        }

        tts_response = requests.post(
            elevenlabs_url,
            json=elevenlabs_payload,
            headers=elevenlabs_headers,
            timeout=60
        )

        if tts_response.status_code != 200:
            return JSONResponse(
                status_code=500,
                content={
                    "error": "ElevenLabs voice generation failed",
                    "details": tts_response.text,
                    "user_text": user_text,
                    "ai_text": ai_text
                }
            )

        return Response(
            content=tts_response.content,
            media_type="audio/mpeg",
            headers={
                "X-User-Text": user_text.encode("latin-1", "ignore").decode("latin-1"),
                "X-AI-Text": ai_text.encode("latin-1", "ignore").decode("latin-1"),
                "X-TTS-Mode": "elevenlabs",
            },
        )

    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"error": f"Voice assistant error: {str(e)}"}
        )

    finally:
        if temp_audio_path:
            try:
                os.remove(temp_audio_path)
            except Exception:
                pass
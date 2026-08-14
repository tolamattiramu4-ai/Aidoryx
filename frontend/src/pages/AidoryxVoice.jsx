import { useCallback, useEffect, useRef, useState } from "react";
import "../App.css";

export default function AidoryxVoice() {
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [status, setStatus] = useState("Ready");
  const [lastUserText, setLastUserText] = useState("");
  const [lastAiText, setLastAiText] = useState("");
  const [language, setLanguage] = useState("en");
  const [voices, setVoices] = useState([]);

  const recognitionRef = useRef(null);
  const voiceModeRef = useRef(false);
  const speakingRef = useRef(false);
  const listeningRef = useRef(false);
  const restartTimerRef = useRef(null);
  const noSpeechCountRef = useRef(0);

  const languageOptions = {
    en: {
      name: "English",
      voiceLang: "en-IN",
      instruction: "Answer in English.",
      welcome: "Hello, I am Aidoryx Voice. How can I help you today?",
      next: "You can ask your next question.",
      waiting: "I am waiting for your question. Please speak when you are ready.",
    },
    hi: {
      name: "हिन्दी",
      voiceLang: "hi-IN",
      instruction: "हिन्दी में उत्तर दीजिए।",
      welcome: "नमस्ते, मैं एडोरिक्स वॉइस हूँ। मैं आपकी कैसे मदद कर सकता हूँ?",
      next: "आप अपना अगला सवाल पूछ सकते हैं।",
      waiting: "मैं आपके सवाल का इंतजार कर रहा हूँ। कृपया तैयार होने पर बोलिए।",
    },
    kn: {
      name: "ಕನ್ನಡ",
      voiceLang: "kn-IN",
      instruction: "ಕನ್ನಡದಲ್ಲಿ ಉತ್ತರಿಸಿ.",
      welcome: "ನಮಸ್ಕಾರ, ನಾನು ಎಡೋರಿಕ್ಸ್ ವಾಯ್ಸ್. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",
      next: "ನೀವು ನಿಮ್ಮ ಮುಂದಿನ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಬಹುದು.",
      waiting: "ನಾನು ನಿಮ್ಮ ಪ್ರಶ್ನೆಗಾಗಿ ಕಾಯುತ್ತಿದ್ದೇನೆ. ದಯವಿಟ್ಟು ಸಿದ್ಧವಾದಾಗ ಮಾತನಾಡಿ.",
    },
    ta: {
      name: "தமிழ்",
      voiceLang: "ta-IN",
      instruction: "தமிழில் பதிலளிக்கவும்.",
      welcome: "வணக்கம், நான் Aidoryx Voice. இன்று உங்களுக்கு எப்படி உதவலாம்?",
      next: "நீங்கள் உங்கள் அடுத்த கேள்வியை கேட்கலாம்.",
      waiting: "நான் உங்கள் கேள்விக்காக காத்திருக்கிறேன். தயார் ஆனபோது பேசுங்கள்.",
    },
    te: {
      name: "తెలుగు",
      voiceLang: "te-IN",
      instruction: "తెలుగులో సమాధానం ఇవ్వండి.",
      welcome: "నమస్తే, నేను Aidoryx Voice. నేను మీకు ఎలా సహాయం చేయగలను?",
      next: "మీరు మీ తదుపరి ప్రశ్న అడగవచ్చు.",
      waiting: "నేను మీ ప్రశ్న కోసం వేచి ఉన్నాను. మీరు సిద్ధంగా ఉన్నప్పుడు మాట్లాడండి.",
    },
    mr: {
      name: "मराठी",
      voiceLang: "mr-IN",
      instruction: "मराठीत उत्तर द्या.",
      welcome: "नमस्कार, मी Aidoryx Voice आहे. मी तुमची कशी मदत करू शकतो?",
      next: "तुम्ही तुमचा पुढचा प्रश्न विचारू शकता.",
      waiting: "मी तुमच्या प्रश्नाची वाट पाहत आहे. तयार झाल्यावर बोला.",
    },
    bn: {
      name: "বাংলা",
      voiceLang: "bn-IN",
      instruction: "বাংলায় উত্তর দিন।",
      welcome: "নমস্কার, আমি Aidoryx Voice। আমি আপনাকে কীভাবে সাহায্য করতে পারি?",
      next: "আপনি আপনার পরবর্তী প্রশ্ন করতে পারেন।",
      waiting: "আমি আপনার প্রশ্নের জন্য অপেক্ষা করছি। প্রস্তুত হলে বলুন।",
    },
    gu: {
      name: "ગુજરાતી",
      voiceLang: "gu-IN",
      instruction: "ગુજરાતીમાં જવાબ આપો.",
      welcome: "નમસ્તે, હું Aidoryx Voice છું. હું તમારી કેવી રીતે મદદ કરી શકું?",
      next: "તમે તમારો આગળનો પ્રશ્ન પૂછી શકો છો.",
      waiting: "હું તમારા પ્રશ્નની રાહ જોઈ રહ્યો છું. તૈયાર હો ત્યારે બોલો.",
    },
    ml: {
      name: "മലയാളം",
      voiceLang: "ml-IN",
      instruction: "മലയാളത്തിൽ ഉത്തരം നൽകുക.",
      welcome: "നമസ്കാരം, ഞാൻ Aidoryx Voice ആണ്. ഞാൻ നിങ്ങളെ എങ്ങനെ സഹായിക്കാം?",
      next: "നിങ്ങൾക്ക് നിങ്ങളുടെ അടുത്ത ചോദ്യം ചോദിക്കാം.",
      waiting: "ഞാൻ നിങ്ങളുടെ ചോദ്യത്തിനായി കാത്തിരിക്കുന്നു. തയ്യാറായാൽ സംസാരിക്കുക.",
    },
    ur: {
      name: "اردو",
      voiceLang: "ur-IN",
      instruction: "اردو میں جواب دیں۔",
      welcome: "السلام علیکم، میں Aidoryx Voice ہوں۔ میں آپ کی کیسے مدد کر سکتا ہوں؟",
      next: "آپ اپنا اگلا سوال پوچھ سکتے ہیں۔",
      waiting: "میں آپ کے سوال کا انتظار کر رہا ہوں۔ تیار ہوں تو بولیں۔",
    },
  };

  function clearRestartTimer() {
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  }

  useEffect(() => {
    const loadVoices = () => {
      if ("speechSynthesis" in window) {
        setVoices(window.speechSynthesis.getVoices());
      }
    };

    if ("speechSynthesis" in window) {
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  const stopEverything = useCallback(() => {
    voiceModeRef.current = false;
    speakingRef.current = false;
    listeningRef.current = false;
    noSpeechCountRef.current = 0;

    clearRestartTimer();

    setIsVoiceMode(false);
    setStatus("Stopped");

    try {
      if (recognitionRef.current) {
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
    } catch (error) {
      console.log("Stop recognition error:", error);
    }

    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    } catch (error) {
      console.log("Stop speech error:", error);
    }
  }, []);

  useEffect(() => {
    return () => {
      stopEverything();
    };
  }, [stopEverything]);

  function cleanTextForSpeech(text) {
    if (!text) return "";

    return text
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/\*(.*?)\*/g, "$1")
      .replace(/__(.*?)__/g, "$1")
      .replace(/_(.*?)_/g, "$1")
      .replace(/^#{1,6}\s+/gm, "")
      .replace(/^\s*[-*+]\s+/gm, "")
      .replace(/^\s*\d+\.\s+/gm, "")
      .replace(/`{1,3}([^`]+)`{1,3}/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/<[^>]*>/g, "")
      .replace(/[*#>`~|]/g, "")
      .replace(/\n+/g, ". ")
      .replace(/\.{2,}/g, ".")
      .replace(/\s+/g, " ")
      .trim();
  }

  function getBestVoice() {
    if (!voices.length) return null;

    const selectedVoiceLang = languageOptions[language].voiceLang;
    const prefix = selectedVoiceLang.split("-")[0].toLowerCase();

    return (
      voices.find((voice) => voice.lang === selectedVoiceLang) ||
      voices.find((voice) => voice.lang.toLowerCase().startsWith(prefix)) ||
      voices.find((voice) => voice.name.toLowerCase().includes("natural")) ||
      voices.find((voice) => voice.name.toLowerCase().includes("neural")) ||
      voices.find((voice) => voice.lang.startsWith("en")) ||
      voices[0]
    );
  }

  function speak(text, afterSpeak) {
    if (!text || !voiceModeRef.current) return;

    if (!("speechSynthesis" in window)) {
      alert("Voice response is not supported in this browser.");
      stopEverything();
      return;
    }

    try {
      window.speechSynthesis.cancel();
    } catch (error) {
      console.log("Speech cancel error:", error);
    }

    const cleanSpeechText = cleanTextForSpeech(text);

    if (!cleanSpeechText) {
      speakingRef.current = false;
      setStatus("No speakable text found.");
      return;
    }

    speakingRef.current = true;
    setStatus("Speaking...");

    const utterance = new SpeechSynthesisUtterance(cleanSpeechText);
    const selectedVoice = getBestVoice();

    if (selectedVoice) {
      utterance.voice = selectedVoice;
      utterance.lang = selectedVoice.lang;
    } else {
      utterance.lang = languageOptions[language].voiceLang;
    }

    utterance.rate = 0.88;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onend = () => {
      speakingRef.current = false;

      if (voiceModeRef.current && typeof afterSpeak === "function") {
        setTimeout(afterSpeak, 700);
      }
    };

    utterance.onerror = () => {
      speakingRef.current = false;

      if (voiceModeRef.current && typeof afterSpeak === "function") {
        setTimeout(afterSpeak, 700);
      }
    };

    window.speechSynthesis.speak(utterance);
  }

  async function getAiResponse(question) {
    try {
      setStatus("Thinking...");

      const selectedLanguage = languageOptions[language];

      const prompt = `
You are Aidoryx Voice, a helpful citizen assistance voice assistant.

User question:
${question}

Language rule:
${selectedLanguage.instruction}

Rules:
- Answer only in the selected language.
- Give a helpful and practical answer.
- Use simple citizen-friendly language.
- Do not use markdown formatting.
- Do not use symbols like **, *, #, backticks, or bullet characters.
- Write in plain natural sentences because the answer will be spoken aloud.
- If it is an emergency or danger situation, tell the user to call 112 immediately.
- If it is about schemes, jobs, legal help, hospitals, police, maps, weather, or complaints, guide the user properly.
`;

      const response = await fetch("http://localhost:8000/ai/guidance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: prompt,
          message: prompt,
          query: prompt,
        }),
      });

      if (!response.ok) {
        return "Backend responded with an error. Please check your FastAPI route.";
      }

      const data = await response.json();

      return (
        data.answer ||
        data.response ||
        data.message ||
        data.reply ||
        "I understood your question, but I could not generate a proper answer."
      );
    } catch (error) {
      console.log("AI response error:", error);
      return "Backend is not connected. Please start your FastAPI backend on port 8000.";
    }
  }

  function startListeningSafely() {
    if (!voiceModeRef.current) return;
    if (speakingRef.current) return;
    if (listeningRef.current) return;

    clearRestartTimer();

    restartTimerRef.current = setTimeout(() => {
      startListening();
    }, 900);
  }

  function startListening() {
    if (!voiceModeRef.current) return;
    if (speakingRef.current) return;
    if (listeningRef.current) return;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice recognition is not supported. Please use Google Chrome.");
      stopEverything();
      return;
    }

    try {
      if (recognitionRef.current) {
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.stop();
      }
    } catch (error) {
      console.log("Old recognition stop error:", error);
    }

    const recognition = new SpeechRecognition();

    recognition.lang = languageOptions[language].voiceLang;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognitionRef.current = recognition;

    let finalTranscript = "";

    recognition.onstart = () => {
      if (!voiceModeRef.current) return;

      listeningRef.current = true;
      setStatus("Listening...");
    };

    recognition.onresult = (event) => {
      let liveText = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalTranscript += transcript + " ";
        } else {
          liveText += transcript;
        }
      }

      setLastUserText(finalTranscript || liveText);
    };

    recognition.onerror = (event) => {
      listeningRef.current = false;

      if (!voiceModeRef.current) return;

      console.log("Speech recognition error:", event.error);

      if (event.error === "no-speech") {
        noSpeechCountRef.current += 1;

        if (noSpeechCountRef.current >= 3) {
          const text = languageOptions[language].waiting;

          setLastAiText(text);

          speak(text, () => {
            noSpeechCountRef.current = 0;
            startListeningSafely();
          });

          return;
        }

        setStatus("Waiting for your voice...");
        startListeningSafely();
        return;
      }

      if (event.error === "language-not-supported") {
        setStatus("This listening language is not supported in this browser.");
        return;
      }

      if (event.error === "aborted") {
        return;
      }

      setStatus("Restarting listener...");
      startListeningSafely();
    };

    recognition.onend = () => {
      listeningRef.current = false;

      if (!voiceModeRef.current) return;

      const spokenText = finalTranscript.trim();

      if (spokenText.length > 0) {
        noSpeechCountRef.current = 0;
        handleUserSpeech(spokenText);
      } else {
        setStatus("Waiting for your voice...");
        startListeningSafely();
      }
    };

    try {
      recognition.start();
    } catch (error) {
      listeningRef.current = false;
      console.log("Recognition start error:", error);
      startListeningSafely();
    }
  }

  async function handleUserSpeech(spokenText) {
    if (!spokenText || !voiceModeRef.current) return;

    setLastUserText(spokenText);

    const aiAnswer = await getAiResponse(spokenText);

    if (!voiceModeRef.current) return;

    setLastAiText(aiAnswer);

    speak(aiAnswer, () => {
      if (!voiceModeRef.current) return;

      const followUp = languageOptions[language].next;
      setLastAiText(followUp);

      speak(followUp, () => {
        startListeningSafely();
      });
    });
  }

  function startVoiceMode() {
    clearRestartTimer();

    voiceModeRef.current = true;
    setIsVoiceMode(true);
    setStatus("Starting...");
    setLastUserText("");
    setLastAiText("");
    noSpeechCountRef.current = 0;

    const welcome = languageOptions[language].welcome;
    setLastAiText(welcome);

    speak(welcome, () => {
      startListeningSafely();
    });
  }

  return (
    <div className="aidoryx-page">
      <div className="aidoryx-card">
        <div className="voice-glow"></div>

        <h1 className="aidoryx-title">🎙️ Aidoryx Voice</h1>

        <p className="aidoryx-voice-subtitle">
          Continuous multilingual AI voice assistant for citizen services
        </p>

        <div className="ai-language-box">
          <label className="ai-language-label">Select Speaking Language</label>

          <select
            className="ai-language-select"
            value={language}
            onChange={(e) => {
              stopEverything();
              setLanguage(e.target.value);
            }}
            disabled={isVoiceMode}
          >
            {Object.entries(languageOptions).map(([code, lang]) => (
              <option key={code} value={code}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>

        <div className={`voice-orb ${isVoiceMode ? "active" : ""}`}>
          <span>{isVoiceMode ? "LIVE" : "AI"}</span>
        </div>

        <h2 className="voice-status">{status}</h2>

        <div className="voice-transcript-box">
          <p>
            <strong>You:</strong>{" "}
            {lastUserText || "Your spoken question will appear here..."}
          </p>

          <p>
            <strong>Aidoryx Voice:</strong>{" "}
            {lastAiText || "AI response will appear here..."}
          </p>
        </div>

        <div className="voice-buttons">
          {!isVoiceMode ? (
            <button className="start-voice-btn" onClick={startVoiceMode}>
              ▶ Start Aidoryx Voice
            </button>
          ) : (
            <button className="stop-voice-btn" onClick={stopEverything}>
              ⏹ Stop Aidoryx Voice
            </button>
          )}
        </div>

        <p className="voice-help-text">
          Select a language first, then click Start. Speak in the same selected
          language. Aidoryx will answer and speak in that language.
        </p>
      </div>
    </div>
  );
}
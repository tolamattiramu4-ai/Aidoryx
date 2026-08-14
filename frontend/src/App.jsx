import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./services/firebase";
import AuthPage from "./components/AuthPage";

import "./App.css";
import OpenStreetMapPage from "./pages/OpenStreetMapPage";
import UserAccountKYC from "./pages/UserAccountKYC";
import LanguageSelector from "./components/LanguageSelector";
import AidoryxVoice from "./pages/AidoryxVoice";
import RazorpayPayment from "./pages/RazorpayPayment";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";


const API_BASE = "http://127.0.0.1:8000";



function App() {
  const [activeTab, setActiveTab] = useState("weather");
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        if (currentUser) {
          await currentUser.reload();

          if (currentUser.emailVerified) {
            setUser(currentUser);
          } else {
            setUser(null);
          }
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Authentication checking error:", error);
        setUser(null);
      } finally {
        setCheckingAuth(false);
      }
    });

    return () => unsubscribe();
  }, []);

  
  
  const tabs = [
    { id: "accountKyc", name: "User Account", icon: "🪪" },
    { id: "razorpay", name: "Payments", icon: "💳" },
    { id: "weather", name: "Weather API", icon: "🌦️" },
    { id: "voice", name: "Aidoryx Voice", icon: "🎙️" },
    { id: "ai", name: "AI Guidance", icon: "💬" },
    { id: "complaint", name: "Complaint System", icon: "📝" },
    { id: "emergency", name: "Emergency Numbers", icon: "🚨" },
    { id: "schemes", name: "Schemes Finder", icon: "🏛️" },
    { id: "jobs", name: "Jobs & Skills", icon: "🎓" },
    { id: "legal", name: "Legal Help", icon: "⚖️" },
    { id: "privateSector", name: "Private Sector", icon: "🏢" },
    { id: "vehiclesTraffic", name: "Vehicles & Traffic", icon: "🚦" },
    { id: "landRisk", name: "Land Risk", icon: "🏘️" },
    { id: "places", name: "Nearby Places", icon: "📍" },
    { id: "map", name: "OpenStreetMap", icon: "🗺️" },
  ];

  if (checkingAuth) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: "22px",
          fontWeight: "800",
        }}
      >
        Loading Aidoryx...
      </div>
    );
  }

  if (!user) {
    return <AuthPage onLoginSuccess={setUser} />;
  }

  const logoutUser = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="dashboard-brand">
            <img
              src="/aidoryx-logo.png"
              alt="Aidoryx Logo"
              className="dashboard-logo"
            />

            <div className="dashboard-brand-text">
              <h2 className="dashboard-brand-title">Aidoryx</h2>
              <p className="dashboard-brand-subtitle">AI Citizen Assistance</p>
            </div>
          </div>
        </div>

        <LanguageSelector />

        <nav>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={activeTab === tab.id ? "nav-btn active" : "nav-btn"}
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.icon}</span>
              {tab.name}
            </button>
          ))}
        </nav>

        <div className="user-box">
          <p className="user-email">{user?.email}</p>

          <button
            type="button"
            className="logout-btn"
            onClick={logoutUser}
          >
            Logout
          </button>
        </div>
      </aside>

      <main className="main">
        <section className="hero">
          <div>
            <p className="tag">Real-Time Citizen Assistance Platform</p>
            <h1>Aidoryx Dashboard</h1>
            <p>
              Weather, AI guidance, complaints, emergency numbers, government
              schemes, jobs, legal help, maps, private sector services, and
              nearby citizen services.
            </p>
          </div>

          
        </section>

        <section className="content-card">
          {activeTab === "accountKyc" && <UserAccountKYC />}
          {activeTab === "razorpay" && <RazorpayPayment />}
          {activeTab === "weather" && <Weather />}
          {activeTab === "voice" && <AidoryxVoice />}
          {activeTab === "ai" && <AIGuidance />}
          {activeTab === "complaint" && <ComplaintSystem />}
          {activeTab === "emergency" && <EmergencyNumbers />}
          {activeTab === "schemes" && <SchemesFinder />}
          {activeTab === "jobs" && <JobsAndSkills />}
          {activeTab === "legal" && <LegalHelp />}
          {activeTab === "privateSector" && <PrivateSector />}
          {activeTab === "vehiclesTraffic" && <VehiclesTraffic />}
          {activeTab === "landRisk" && <LandRiskCheck />}
          {activeTab === "places" && <NearbyPlaces />}
          {activeTab === "map" && <OpenStreetMapPage />}
        </section>
      </main>
    </div>
  );
}


function SectionTitle({ title, desc }) {
  return (
    <div className="section-header">
      <h2>{title}</h2>
      <p>{desc}</p>
    </div>
  );
}

function InfoCard({ title, value, desc }) {
  return (
    <div className="info-card">
      <p>{title}</p>
      <h3>{value}</h3>
      {desc && <small>{desc}</small>}
    </div>
  );
}









function Weather() {
  const [city, setCity] = useState(
    localStorage.getItem("last_weather_city") || ""
  );

  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [airQuality, setAirQuality] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [searchedCity, setSearchedCity] = useState("");

  const resetWeatherData = () => {
    setWeather(null);
    setForecast([]);
    setAirQuality(null);
    setMessage("");
  };

  const handleWeatherResponse = (data) => {
    const current = data.current || data;

    setWeather(current);
    setForecast(data.forecast || []);
    setAirQuality(data.air_quality || null);
  };

  const getWeatherByCity = async () => {
    const typedCity = city.trim();

    if (!typedCity) {
      alert("Enter city name");
      return;
    }

    setLoading(true);
    resetWeatherData();
    setSearchedCity(typedCity);
    setMessage(`Searching weather for ${typedCity}...`);

    try {
      const res = await fetch(
        `${API_BASE}/weather?city=${encodeURIComponent(typedCity)}`
      );

      const data = await res.json();

      if (!res.ok || data.success === false) {
        setWeather({
          error:
            data.detail ||
            data.error ||
            data.message ||
            "Weather data not found.",
        });
        return;
      }

      handleWeatherResponse(data);

      setCity(typedCity);
      setSearchedCity(typedCity);
      localStorage.setItem("last_weather_city", typedCity);

      setMessage(`Weather loaded for searched place: ${typedCity}`);
    } catch (error) {
      console.error(error);
      setWeather({
        error: "Backend connection error. Start FastAPI backend first.",
      });
    } finally {
      setLoading(false);
    }
  };

  const getAQIStatus = (aqi) => {
    if (Number(aqi) === 1) return "Good";
    if (Number(aqi) === 2) return "Fair";
    if (Number(aqi) === 3) return "Moderate";
    if (Number(aqi) === 4) return "Poor";
    if (Number(aqi) === 5) return "Very Poor";
    return "N/A";
  };

  const getWeatherAlert = () => {
    if (!weather || weather.error) return null;

    const temp = Number(weather.temperature);
    const wind = Number(weather.wind_speed);
    const condition = String(weather.condition || "").toLowerCase();

    if (condition.includes("thunder") || condition.includes("storm")) {
      return {
        type: "danger",
        text: "Thunderstorm alert. Stay indoors and avoid open areas.",
      };
    }

    if (condition.includes("rain")) {
      return {
        type: "warning",
        text: "Rain alert. Carry an umbrella and avoid flooded roads.",
      };
    }

    if (temp >= 38) {
      return {
        type: "danger",
        text: "Heat alert. Drink water frequently and avoid direct sunlight.",
      };
    }

    if (wind >= 12) {
      return {
        type: "warning",
        text: "Strong wind alert. Be careful while travelling.",
      };
    }

    return {
      type: "safe",
      text: "Weather is normal. No major alert currently.",
    };
  };

  const alert = getWeatherAlert();

  const lat = weather?.lat;
  const lon = weather?.lon;

  const displayTitle =
    searchedCity || city || weather?.city || "Searched Place";

  return (
    <div className="weather-dashboard">
      <SectionTitle
        title="Weather API"
        desc="Search any place to get weather details, map, air quality, alerts, and forecast."
      />

      <div className="location-search-row">
        <input
          className="input-box"
          placeholder="Enter city, example: Bengaluru"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") getWeatherByCity();
          }}
        />

        <button
          type="button"
          className="primary-btn"
          onClick={getWeatherByCity}
          disabled={loading}
        >
          {loading ? "Searching..." : "Search Place"}
        </button>
      </div>

      <p className="weather-help-text">
        Enter any city or place name to get weather details, map, air quality,
        safety alert, and 5-day forecast.
      </p>

      {message && <div className="result-box success">{message}</div>}

      {weather && (
        <>
          {weather.error ? (
            <div className="result-box danger">{weather.error}</div>
          ) : (
            <>
              <div className="weather-mode-badge">
                🔍 Showing Searched Place Weather
              </div>

              <div className="weather-main-card">
                <div className="weather-main-info">
                  {weather.icon && (
                    <img
                      className="weather-icon"
                      src={`https://openweathermap.org/img/wn/${weather.icon}@4x.png`}
                      alt={weather.condition || "Weather icon"}
                    />
                  )}

                  <div>
                    <h2>
                      {displayTitle}
                      {weather.country ? `, ${weather.country}` : ""}
                    </h2>
                    <p>{weather.condition || "N/A"}</p>
                    <h1>{weather.temperature ?? "N/A"}°C</h1>
                  </div>
                </div>

                {alert && (
                  <div className={`weather-alert ${alert.type}`}>
                    <h3>Weather Safety Alert</h3>
                    <p>{alert.text}</p>
                  </div>
                )}
              </div>

              <div className="result-grid">
                <InfoCard title="Place Name" value={weather.city || "N/A"} />
                <InfoCard title="Country" value={weather.country || "N/A"} />

                <InfoCard
                  title="Temperature"
                  value={`${weather.temperature ?? "N/A"}°C`}
                />

                <InfoCard
                  title="Feels Like"
                  value={`${weather.feels_like ?? "N/A"}°C`}
                />

                <InfoCard
                  title="Humidity"
                  value={`${weather.humidity ?? "N/A"}%`}
                />

                <InfoCard
                  title="Condition"
                  value={weather.condition || "N/A"}
                />

                <InfoCard
                  title="Wind Speed"
                  value={`${weather.wind_speed ?? "N/A"} m/s`}
                />

                <InfoCard
                  title="Wind Degree"
                  value={`${weather.wind_degree ?? "N/A"}°`}
                />

                <InfoCard
                  title="Pressure"
                  value={`${weather.pressure ?? "N/A"} hPa`}
                />

                <InfoCard
                  title="Visibility"
                  value={`${weather.visibility ?? "N/A"} km`}
                />

                <InfoCard
                  title="Cloudiness"
                  value={`${weather.clouds ?? "N/A"}%`}
                />

                <InfoCard title="Sunrise" value={weather.sunrise || "N/A"} />
                <InfoCard title="Sunset" value={weather.sunset || "N/A"} />
                <InfoCard title="Latitude" value={lat ?? "N/A"} />
                <InfoCard title="Longitude" value={lon ?? "N/A"} />
              </div>

              {lat && lon && (
                <div className="weather-map-card">
                  <h2>📍 Searched Place Map</h2>

                  <iframe
                    className="weather-map-frame"
                    title="Weather Location Map"
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${
                      Number(lon) - 0.005
                    }%2C${Number(lat) - 0.005}%2C${
                      Number(lon) + 0.005
                    }%2C${
                      Number(lat) + 0.005
                    }&layer=mapnik&marker=${lat}%2C${lon}`}
                  ></iframe>

                  <div className="weather-map-actions">
                    <a
                      href={`https://www.google.com/maps?q=${lat},${lon}`}
                      target="_blank"
                      rel="noreferrer"
                      className="map-link-btn"
                    >
                      Open in Google Maps
                    </a>

                    <a
                      href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=18/${lat}/${lon}`}
                      target="_blank"
                      rel="noreferrer"
                      className="map-link-btn green"
                    >
                      Open in OpenStreetMap
                    </a>
                  </div>
                </div>
              )}

              {airQuality && (
                <div className="weather-extra-card">
                  <h2>🌫️ Air Quality Index</h2>

                  <div className="result-grid">
                    <InfoCard
                      title="AQI"
                      value={`${airQuality.aqi ?? "N/A"} - ${getAQIStatus(
                        airQuality.aqi
                      )}`}
                    />

                    <InfoCard title="PM2.5" value={airQuality.pm2_5 ?? "N/A"} />
                    <InfoCard title="PM10" value={airQuality.pm10 ?? "N/A"} />
                    <InfoCard title="CO" value={airQuality.co ?? "N/A"} />
                    <InfoCard title="NO" value={airQuality.no ?? "N/A"} />
                    <InfoCard title="NO2" value={airQuality.no2 ?? "N/A"} />
                    <InfoCard title="O3" value={airQuality.o3 ?? "N/A"} />
                    <InfoCard title="SO2" value={airQuality.so2 ?? "N/A"} />
                    <InfoCard title="NH3" value={airQuality.nh3 ?? "N/A"} />
                  </div>
                </div>
              )}

              {forecast.length > 0 && (
                <div className="weather-extra-card">
                  <h2>📅 5-Day Forecast</h2>

                  <div className="forecast-grid">
                    {forecast.map((item, index) => (
                      <div className="forecast-card" key={index}>
                        <h3>{item.date || `Day ${index + 1}`}</h3>

                        {item.icon && (
                          <img
                            src={`https://openweathermap.org/img/wn/${item.icon}@2x.png`}
                            alt={item.condition || "Forecast"}
                          />
                        )}

                        <h2>{item.temperature ?? "N/A"}°C</h2>
                        <p>{item.condition || "N/A"}</p>

                        <span>Feels Like: {item.feels_like ?? "N/A"}°C</span>
                        <span>Humidity: {item.humidity ?? "N/A"}%</span>
                        <span>Wind: {item.wind_speed ?? "N/A"} m/s</span>
                        <span>Clouds: {item.clouds ?? "N/A"}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

function AIGuidance() {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voices, setVoices] = useState([]);
  const [language, setLanguage] = useState("en");

  const languageOptions = {
    en: {
      name: "English",
      instruction: "Answer in English.",
      voiceLang: "en-IN",
      placeholder:
        "Example: I am a student. Which government schemes can help me?",
      error: "Backend connection error. Please start FastAPI backend first.",
      voiceMissing:
        "English voice is not available in this browser. Please check your system speech settings.",
    },

    hi: {
      name: "हिन्दी",
      instruction: "हिन्दी में उत्तर दीजिए।",
      voiceLang: "hi-IN",
      placeholder:
        "उदाहरण: मैं एक छात्र हूँ। कौन सी सरकारी योजनाएं मेरी मदद कर सकती हैं?",
      error:
        "बैकएंड कनेक्शन त्रुटि। कृपया पहले FastAPI बैकएंड शुरू करें।",
      voiceMissing:
        "हिन्दी आवाज़ उपलब्ध नहीं है। कृपया Windows Settings में Hindi speech voice install करें।",
    },

    kn: {
      name: "ಕನ್ನಡ",
      instruction: "ಕನ್ನಡದಲ್ಲಿ ಉತ್ತರಿಸಿ.",
      voiceLang: "kn-IN",
      placeholder:
        "ಉದಾಹರಣೆ: ನಾನು ವಿದ್ಯಾರ್ಥಿ. ಯಾವ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು ನನಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",
      error:
        "ಬ್ಯಾಕೆಂಡ್ ಸಂಪರ್ಕ ದೋಷ. ದಯವಿಟ್ಟು ಮೊದಲು FastAPI ಬ್ಯಾಕೆಂಡ್ ಪ್ರಾರಂಭಿಸಿ.",
      voiceMissing:
        "ಕನ್ನಡ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು Windows Settings ನಲ್ಲಿ Kannada speech voice install ಮಾಡಿ.",
    },

    ta: {
      name: "தமிழ்",
      instruction: "தமிழில் பதிலளிக்கவும்.",
      voiceLang: "ta-IN",
      placeholder:
        "உதாரணம்: நான் ஒரு மாணவன். எந்த அரசு திட்டங்கள் எனக்கு உதவும்?",
      error:
        "பின்தள இணைப்பு பிழை. முதலில் FastAPI பின்தளத்தை தொடங்கவும்.",
      voiceMissing:
        "தமிழ் குரல் கிடைக்கவில்லை. Windows Settings இல் Tamil speech voice install செய்யவும்.",
    },

    te: {
      name: "తెలుగు",
      instruction: "తెలుగులో సమాధానం ఇవ్వండి.",
      voiceLang: "te-IN",
      placeholder:
        "ఉదాహరణ: నేను విద్యార్థిని. ఏ ప్రభుత్వ పథకాలు నాకు సహాయపడతాయి?",
      error:
        "బ్యాకెండ్ కనెక్షన్ లోపం. దయచేసి ముందుగా FastAPI బ్యాకెండ్ ప్రారంభించండి.",
      voiceMissing:
        "తెలుగు వాయిస్ అందుబాటులో లేదు. Windows Settings లో Telugu speech voice install చేయండి.",
    },

    mr: {
      name: "मराठी",
      instruction: "मराठीत उत्तर द्या.",
      voiceLang: "mr-IN",
      placeholder:
        "उदाहरण: मी विद्यार्थी आहे. कोणत्या सरकारी योजना मला मदत करू शकतात?",
      error:
        "बॅकएंड कनेक्शन त्रुटी. कृपया आधी FastAPI बॅकएंड सुरू करा.",
      voiceMissing:
        "मराठी आवाज उपलब्ध नाही. कृपया Windows Settings मध्ये Marathi speech voice install करा.",
    },

    bn: {
      name: "বাংলা",
      instruction: "বাংলায় উত্তর দিন।",
      voiceLang: "bn-IN",
      placeholder:
        "উদাহরণ: আমি একজন ছাত্র। কোন সরকারি প্রকল্প আমাকে সাহায্য করতে পারে?",
      error:
        "ব্যাকএন্ড সংযোগ ত্রুটি। অনুগ্রহ করে প্রথমে FastAPI ব্যাকএন্ড চালু করুন।",
      voiceMissing:
        "বাংলা voice available নেই। Windows Settings থেকে Bengali speech voice install করুন।",
    },

    gu: {
      name: "ગુજરાતી",
      instruction: "ગુજરાતીમાં જવાબ આપો.",
      voiceLang: "gu-IN",
      placeholder:
        "ઉદાહરણ: હું વિદ્યાર્થી છું. કઈ સરકારી યોજનાઓ મને મદદ કરી શકે?",
      error:
        "બેકએન્ડ કનેક્શન ભૂલ. કૃપા કરીને પહેલા FastAPI બેકએન્ડ શરૂ કરો.",
      voiceMissing:
        "ગુજરાતી અવાજ ઉપલબ્ધ નથી. Windows Settings માં Gujarati speech voice install કરો.",
    },

    ml: {
      name: "മലയാളം",
      instruction: "മലയാളത്തിൽ ഉത്തരം നൽകുക.",
      voiceLang: "ml-IN",
      placeholder:
        "ഉദാഹരണം: ഞാൻ ഒരു വിദ്യാർത്ഥിയാണ്. ഏത് സർക്കാർ പദ്ധതികൾ എനിക്ക് സഹായകരമാകും?",
      error:
        "ബാക്കെൻഡ് കണക്ഷൻ പിശക്. ദയവായി ആദ്യം FastAPI ബാക്കെൻഡ് ആരംഭിക്കുക.",
      voiceMissing:
        "മലയാളം voice ലഭ്യമല്ല. Windows Settingsൽ Malayalam speech voice install ചെയ്യുക.",
    },

    ur: {
      name: "اردو",
      instruction: "اردو میں جواب دیں۔",
      voiceLang: "ur-IN",
      placeholder:
        "مثال: میں ایک طالب علم ہوں۔ کون سی سرکاری اسکیمیں میری مدد کر سکتی ہیں؟",
      error:
        "بیک اینڈ کنکشن کی خرابی۔ براہ کرم پہلے FastAPI بیک اینڈ شروع کریں۔",
      voiceMissing:
        "اردو آواز دستیاب نہیں ہے۔ Windows Settings میں Urdu speech voice install کریں۔",
    },

    pa: {
      name: "ਪੰਜਾਬੀ",
      instruction: "ਪੰਜਾਬੀ ਵਿੱਚ ਜਵਾਬ ਦਿਓ।",
      voiceLang: "pa-IN",
      placeholder:
        "ਉਦਾਹਰਨ: ਮੈਂ ਵਿਦਿਆਰਥੀ ਹਾਂ। ਕਿਹੜੀਆਂ ਸਰਕਾਰੀ ਯੋਜਨਾਵਾਂ ਮੇਰੀ ਮਦਦ ਕਰ ਸਕਦੀਆਂ ਹਨ?",
      error:
        "ਬੈਕਐਂਡ ਕਨੈਕਸ਼ਨ ਗਲਤੀ। ਕਿਰਪਾ ਕਰਕੇ ਪਹਿਲਾਂ FastAPI ਬੈਕਐਂਡ ਸ਼ੁਰੂ ਕਰੋ।",
      voiceMissing:
        "ਪੰਜਾਬੀ voice available ਨਹੀਂ ਹੈ। Windows Settings ਵਿੱਚ Punjabi speech voice install ਕਰੋ।",
    },

    or: {
      name: "ଓଡ଼ିଆ",
      instruction: "ଓଡ଼ିଆରେ ଉତ୍ତର ଦିଅନ୍ତୁ।",
      voiceLang: "or-IN",
      placeholder:
        "ଉଦାହରଣ: ମୁଁ ଜଣେ ଛାତ୍ର। କେଉଁ ସରକାରୀ ଯୋଜନା ମୋତେ ସାହାଯ୍ୟ କରିପାରିବ?",
      error:
        "ବ୍ୟାକେଣ୍ଡ ସଂଯୋଗ ତ୍ରୁଟି। ଦୟାକରି ପ୍ରଥମେ FastAPI ବ୍ୟାକେଣ୍ଡ ଆରମ୍ଭ କରନ୍ତୁ।",
      voiceMissing:
        "ଓଡ଼ିଆ voice available ନାହିଁ। Windows Settings ରେ Odia speech voice install କରନ୍ତୁ।",
    },

    as: {
      name: "অসমীয়া",
      instruction: "অসমীয়াত উত্তৰ দিয়ক।",
      voiceLang: "as-IN",
      placeholder:
        "উদাহৰণ: মই এজন ছাত্ৰ। কোনবোৰ চৰকাৰী আঁচনিয়ে মোক সহায় কৰিব পাৰে?",
      error:
        "বেকএণ্ড সংযোগ ত্ৰুটি। অনুগ্ৰহ কৰি প্ৰথমে FastAPI বেকএণ্ড আৰম্ভ কৰক।",
      voiceMissing:
        "অসমীয়া voice available নহয়। Windows Settings ত Assamese speech voice install কৰক।",
    },

    ne: {
      name: "नेपाली",
      instruction: "नेपालीमा उत्तर दिनुहोस्।",
      voiceLang: "ne-NP",
      placeholder:
        "उदाहरण: म विद्यार्थी हुँ। कुन सरकारी योजनाहरूले मलाई सहयोग गर्न सक्छन्?",
      error:
        "ब्याकएन्ड जडान त्रुटि। कृपया पहिले FastAPI ब्याकएन्ड सुरु गर्नुहोस्।",
      voiceMissing:
        "नेपाली voice available छैन। Windows Settings मा Nepali speech voice install गर्नुहोस्।",
    },

    sa: {
      name: "संस्कृतम्",
      instruction: "संस्कृते उत्तरं ददातु।",
      voiceLang: "sa-IN",
      placeholder:
        "उदाहरणम्: अहं छात्रः अस्मि। काः सरकारी योजनाः मम साहाय्यं कर्तुं शक्नुवन्ति?",
      error:
        "पृष्ठभाग-संयोजन-दोषः। कृपया प्रथमं FastAPI आरभत।",
      voiceMissing:
        "संस्कृत voice available नहीं है। Windows Settings में speech voice install करें।",
    },

    es: {
      name: "Español",
      instruction: "Responde en español.",
      voiceLang: "es-ES",
      placeholder:
        "Ejemplo: Soy estudiante. ¿Qué programas gubernamentales pueden ayudarme?",
      error:
        "Error de conexión con el backend. Inicie primero el backend FastAPI.",
      voiceMissing:
        "Spanish voice is not available. Please install Spanish speech voice in Windows settings.",
    },

    fr: {
      name: "Français",
      instruction: "Répondez en français.",
      voiceLang: "fr-FR",
      placeholder:
        "Exemple : Je suis étudiant. Quels programmes gouvernementaux peuvent m'aider ?",
      error:
        "Erreur de connexion au backend. Veuillez d'abord démarrer le backend FastAPI.",
      voiceMissing:
        "French voice is not available. Please install French speech voice in Windows settings.",
    },

    ar: {
      name: "العربية",
      instruction: "أجب باللغة العربية.",
      voiceLang: "ar-SA",
      placeholder:
        "مثال: أنا طالب. ما البرامج الحكومية التي يمكن أن تساعدني؟",
      error:
        "خطأ في الاتصال بالخادم الخلفي. يرجى تشغيل FastAPI أولاً.",
      voiceMissing:
        "Arabic voice is not available. Please install Arabic speech voice in Windows settings.",
    },
  };

  useEffect(() => {
    const loadVoices = () => {
      if ("speechSynthesis" in window) {
        const availableVoices = window.speechSynthesis.getVoices();
        setVoices(availableVoices);
        console.log("Available voices:", availableVoices);
      }
    };

    if ("speechSynthesis" in window) {
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const cleanTextForSpeech = (text) => {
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
  };

  const splitTextIntoChunks = (text, maxLength = 180) => {
    const cleanText = cleanTextForSpeech(text);
    if (!cleanText) return [];

    const sentences = cleanText.match(/[^।.!?]+[।.!?]?/g) || [cleanText];
    const chunks = [];
    let currentChunk = "";

    sentences.forEach((sentence) => {
      const trimmedSentence = sentence.trim();
      if (!trimmedSentence) return;

      if ((currentChunk + " " + trimmedSentence).length <= maxLength) {
        currentChunk += " " + trimmedSentence;
      } else {
        if (currentChunk.trim()) {
          chunks.push(currentChunk.trim());
        }
        currentChunk = trimmedSentence;
      }
    });

    if (currentChunk.trim()) {
      chunks.push(currentChunk.trim());
    }

    return chunks;
  };

  const getBestHumanVoice = () => {
    if (!voices.length) return null;

    const selectedVoiceLang = languageOptions[language].voiceLang;
    const prefix = selectedVoiceLang.split("-")[0].toLowerCase();

    const exactVoice = voices.find(
      (voice) => voice.lang.toLowerCase() === selectedVoiceLang.toLowerCase()
    );

    const prefixVoice = voices.find((voice) =>
      voice.lang.toLowerCase().startsWith(prefix)
    );

    return exactVoice || prefixVoice || null;
  };

  const speakChunks = (chunks, index = 0, selectedVoice = null) => {
    if (index >= chunks.length) {
      setSpeaking(false);
      return;
    }

    const selectedLanguage = languageOptions[language];
    const speech = new SpeechSynthesisUtterance(chunks[index]);

    if (selectedVoice) {
      speech.voice = selectedVoice;
      speech.lang = selectedVoice.lang;
    } else {
      speech.lang = selectedLanguage.voiceLang;
    }

    speech.rate = language === "hi" ? 0.82 : 0.88;
    speech.pitch = 1;
    speech.volume = 1;

    speech.onend = () => {
      speakChunks(chunks, index + 1, selectedVoice);
    };

    speech.onerror = (event) => {
      console.log("Speech error:", event);
      setSpeaking(false);

      if (language !== "en") {
        alert(languageOptions[language].voiceMissing);
      }
    };

    window.speechSynthesis.speak(speech);
  };

  const speakLikeHuman = (text) => {
    if (!text) return;

    if (!("speechSynthesis" in window)) {
      alert("Voice response is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const chunks = splitTextIntoChunks(text);

    if (!chunks.length) return;

    const selectedVoice = getBestHumanVoice();

    if (!selectedVoice && language !== "en") {
      console.warn(
        `No installed voice found for ${languageOptions[language].voiceLang}`
      );
    }

    setSpeaking(true);

    setTimeout(() => {
      speakChunks(chunks, 0, selectedVoice);
    }, 250);
  };

  const stopVoice = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const getGuidance = async () => {
  if (!query.trim()) {
    alert("Please enter your question");
    return;
  }

  setLoading(true);
  setAnswer("");
  stopVoice();

  try {
    const selectedLanguage = languageOptions[language];

    const buildPrompt = (isRetry = false) => `
You are Aidoryx, a helpful citizen assistance platform.

User question:
${query}

Selected language rule:
${selectedLanguage.instruction}

Very important answer rule:
You must answer only in the selected language.
Do not answer in English unless English is selected.
The answer must be detailed in every language, not only English.

Answer size rule:
Write a long, detailed answer with minimum 350 to 500 words.
Write at least 5 clear paragraphs.
Each paragraph must contain at least 3 to 4 full sentences.
Do not give short answers.
Do not summarize too much.
Explain the topic deeply but in simple citizen-friendly language.

Answer structure rule:
Paragraph 1: Explain the main meaning or situation.
Paragraph 2: Explain why it is important for citizens.
Paragraph 3: Give step by step guidance.
Paragraph 4: Give practical examples or important points.
Paragraph 5: Tell what the user should do next.
If the question needs more detail, add extra paragraphs.

Quality rule:
Give a direct and useful answer.
Make the answer practical and easy to understand.
If it is about emergency danger, tell the user to call 112 immediately.
If it is about schemes, jobs, legal help, hospitals, police, maps, weather, or complaints, guide the user properly.
If the user writes in another language, understand the meaning and reply in the selected language.

Formatting rule:
Do not use markdown formatting.
Do not use symbols like **, *, #, backticks, or bullet symbols.
Write in normal plain sentences because the answer will be spoken aloud.

${isRetry ? `
The previous answer was too short.
Now rewrite it again in the selected language with much more explanation.
Make it as detailed as the English answer.
Minimum 5 paragraphs are compulsory.
` : ""}
`;

    const fetchAiAnswer = async (promptText) => {
      const res = await fetch(
        `${API_BASE}/ai-guidance?query=${encodeURIComponent(promptText)}`
      );

      if (!res.ok) {
        throw new Error("Backend response was not OK");
      }

      const data = await res.json();

      return (
        data.answer ||
        data.response ||
        data.message ||
        data.reply ||
        data.error ||
        "Sorry, I could not generate an answer."
      );
    };

    let aiAnswer = await fetchAiAnswer(buildPrompt(false));

    const plainAnswer = cleanTextForSpeech(aiAnswer);
    const wordCount = plainAnswer.split(/\s+/).filter(Boolean).length;

    if (wordCount < 180) {
      aiAnswer = await fetchAiAnswer(buildPrompt(true));
    }

    setAnswer(aiAnswer);
    speakLikeHuman(aiAnswer);
  } catch {
    const errorMessage = languageOptions[language].error;

    setAnswer(errorMessage);
    speakLikeHuman(errorMessage);
  } finally {
    setLoading(false);
  }
};

  return (
    <div>
      <SectionTitle
        title="Aidoryx AI Guidance with Multilingual Voice"
        desc="Ask any question. Aidoryx will give a detailed answer and speak in your selected language."
      />

      <div className="ai-language-box">
        <label className="ai-language-label">Select Answer Language</label>

        <select
          className="ai-language-select"
          value={language}
          onChange={(e) => {
            stopVoice();
            setLanguage(e.target.value);
          }}
        >
          {Object.entries(languageOptions).map(([code, lang]) => (
            <option key={code} value={code}>
              {lang.name}
            </option>
          ))}
        </select>

        <p className="ai-language-note">
          If the selected language does not speak, install that language speech
          voice in Windows Settings, then restart Chrome.
        </p>
      </div>

      <textarea
        className="input-area"
        rows={5}
        placeholder={languageOptions[language].placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <div className="voice-actions">
        <button className="primary-btn" onClick={getGuidance} disabled={loading}>
          {loading ? "Generating Detailed Answer..." : "Ask Aidoryx"}
        </button>

        <button
          type="button"
          className="voice-speak-btn"
          onClick={() => speakLikeHuman(answer)}
          disabled={!answer || speaking}
        >
          {speaking ? "Speaking..." : "🔊 Speak Again"}
        </button>

        <button
          type="button"
          className="voice-stop-btn"
          onClick={stopVoice}
          disabled={!speaking}
        >
          Stop Voice
        </button>
      </div>

      {answer && (
        <div className="result-box" lang={language}>
          <h3>Aidoryx Response</h3>
          <p>{answer}</p>
        </div>
      )}
    </div>
  );
}

function ComplaintSystem() {
  const [complaints, setComplaints] = useState(() => {
    const saved = localStorage.getItem("civix_complaints");
    return saved ? JSON.parse(saved) : [];
  });

  const [activeComplaintTab, setActiveComplaintTab] = useState("all");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("road");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");

  const complaintCategories = [
    { id: "all", name: "All" },
    { id: "road", name: "Road Damage" },
    { id: "street", name: "Street Light" },
    { id: "garbage", name: "Garbage" },
    { id: "water", name: "Water" },
    { id: "electricity", name: "Electricity" },
    { id: "consumer", name: "Consumer" },
    { id: "cyber", name: "Cyber Crime" },
    { id: "general", name: "General" },
  ];

  const complaintCategoryNames = {
    road: "Road Damage",
    street: "Street Light Issue",
    garbage: "Garbage Issue",
    water: "Water Problem",
    electricity: "Electricity Problem",
    consumer: "Consumer Complaint",
    cyber: "Cyber Crime Complaint",
    general: "General Public Grievance",
  };

  const governmentComplaintLinks = {
    road: "https://pgportal.gov.in/",
    street: "https://pgportal.gov.in/",
    garbage: "https://www.swachh.city/",
    water: "https://pgportal.gov.in/",
    electricity: "https://pgportal.gov.in/",
    consumer: "https://consumerhelpline.gov.in/",
    cyber: "https://www.cybercrime.gov.in/",
    general: "https://pgportal.gov.in/",
  };

  const getGovernmentComplaintLink = (complaintCategory) => {
    return governmentComplaintLinks[complaintCategory] || "https://pgportal.gov.in/";
  };

  const saveComplaintsToStorage = (updatedComplaints) => {
    setComplaints(updatedComplaints);
    localStorage.setItem(
      "civix_complaints",
      JSON.stringify(updatedComplaints)
    );
  };

  const submitComplaint = (e) => {
    e.preventDefault();

    if (
      !name.trim() ||
      !phone.trim() ||
      !location.trim() ||
      !description.trim()
    ) {
      setMessage("Please fill all fields before submitting complaint.");
      return;
    }

    const govtPortalLink = getGovernmentComplaintLink(category);

    const newComplaint = {
      id: Date.now(),
      name: name.trim(),
      phone: phone.trim(),
      location: location.trim(),
      category,
      categoryName: complaintCategoryNames[category],
      description: description.trim(),
      status: "Saved in Civix AI",
      governmentPortal: govtPortalLink,
      time: new Date().toLocaleString(),
    };

    const updatedComplaints = [newComplaint, ...complaints];

    saveComplaintsToStorage(updatedComplaints);

    setName("");
    setPhone("");
    setLocation("");
    setCategory("road");
    setDescription("");

    setMessage(
      "Complaint saved in Civix AI. Official government complaint portal opened. Please complete final submission there."
    );

    window.open(govtPortalLink, "_blank", "noopener,noreferrer");
  };

  const deleteComplaint = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this complaint?"
    );

    if (!confirmDelete) return;

    const updatedComplaints = complaints.filter(
      (complaint) => complaint.id !== id
    );

    saveComplaintsToStorage(updatedComplaints);
    setMessage("Complaint deleted successfully.");
  };

  const clearAllComplaints = () => {
    const confirmClear = window.confirm(
      "Are you sure you want to delete all complaints?"
    );

    if (!confirmClear) return;

    saveComplaintsToStorage([]);
    setMessage("All complaints deleted successfully.");
  };

  const updateComplaintStatus = (id, newStatus) => {
    const updatedComplaints = complaints.map((complaint) =>
      complaint.id === id
        ? { ...complaint, status: newStatus }
        : complaint
    );

    saveComplaintsToStorage(updatedComplaints);
  };

  const filteredComplaints = complaints.filter((complaint) => {
    if (activeComplaintTab === "all") return true;

    return (
      complaint.category === activeComplaintTab ||
      complaint.categoryName === complaintCategoryNames[activeComplaintTab]
    );
  });

  const getComplaintCount = (tabId) => {
    if (tabId === "all") return complaints.length;

    return complaints.filter(
      (complaint) =>
        complaint.category === tabId ||
        complaint.categoryName === complaintCategoryNames[tabId]
    ).length;
  };

  return (
    <div>
      <SectionTitle
        title="Civic Complaint System"
        desc="Submit civic issues and open official Indian government complaint portals for final submission."
      />

      <form className="complaint-form" onSubmit={submitComplaint}>
        <div className="form-grid">
          <input
            className="input-box"
            type="text"
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            className="input-box"
            type="tel"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <input
            className="input-box"
            type="text"
            placeholder="Location / Area"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />

          <select
            className="input-box"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="road">Road Damage</option>
            <option value="street">Street Light Issue</option>
            <option value="garbage">Garbage Issue</option>
            <option value="water">Water Problem</option>
            <option value="electricity">Electricity Problem</option>
            <option value="consumer">Consumer Complaint</option>
            <option value="cyber">Cyber Crime Complaint</option>
            <option value="general">General Public Grievance</option>
          </select>
        </div>

        <textarea
          className="input-area"
          rows={5}
          placeholder="Describe the issue clearly"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button type="submit" className="primary-btn">
          Submit Complaint & Open Government Portal
        </button>

        {message && <div className="empty-box">{message}</div>}
      </form>

      <div className="scheme-tabs">
        {complaintCategories.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={
              activeComplaintTab === tab.id
                ? "scheme-tab active"
                : "scheme-tab"
            }
            onClick={() => setActiveComplaintTab(tab.id)}
          >
            {tab.name} ({getComplaintCount(tab.id)})
          </button>
        ))}
      </div>

      <div className="complaint-status-header">
        <h2>Complaint Status</h2>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <p>Total: {filteredComplaints.length}</p>

          {complaints.length > 0 && (
            <button
              type="button"
              className="delete-complaint-btn"
              onClick={clearAllComplaints}
            >
              Delete All
            </button>
          )}
        </div>
      </div>

      {filteredComplaints.length === 0 ? (
        <div className="empty-box">
          No complaints found for this category.
        </div>
      ) : (
        <div className="complaints-list">
          {filteredComplaints.map((complaint) => (
            <div className="complaint-card" key={complaint.id}>
              <div className="complaint-card-header">
                <h3 className="complaint-title">
                  {complaint.categoryName ||
                    complaintCategoryNames[complaint.category] ||
                    complaint.category}
                </h3>

                <button
                  type="button"
                  className="delete-complaint-btn"
                  onClick={() => deleteComplaint(complaint.id)}
                >
                  Delete
                </button>
              </div>

              <p className="complaint-description">
                {complaint.description}
              </p>

              <p>
                <strong>Name:</strong> {complaint.name}
              </p>

              <p>
                <strong>Phone:</strong> {complaint.phone}
              </p>

              <p>
                <strong>Location:</strong> {complaint.location}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                <span className="complaint-status">
                  {complaint.status}
                </span>
              </p>

              <select
                className="input-box"
                value={complaint.status}
                onChange={(e) =>
                  updateComplaintStatus(complaint.id, e.target.value)
                }
              >
                <option value="Saved in Civix AI">Saved in Civix AI</option>
                <option value="Pending on Government Portal">
                  Pending on Government Portal
                </option>
                <option value="Submitted on Government Portal">
                  Submitted on Government Portal
                </option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>

              <p>
                <strong>Government Portal:</strong>{" "}
                <a
                  href={
                    complaint.governmentPortal ||
                    getGovernmentComplaintLink(complaint.category)
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="govt-portal-link"
                >
                  Open Official Portal
                </a>
              </p>

              <p>
                <strong>Time:</strong> {complaint.time}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EmergencyNumbers() {
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [message, setMessage] = useState("");
  const [locationLink, setLocationLink] = useState("");
  const [loadingLocation, setLoadingLocation] = useState(false);

  const emergencyServices = [
    {
      id: 1,
      name: "National Emergency",
      phone: "112",
      icon: "🚨",
      desc: "All emergencies",
    },
    {
      id: 2,
      name: "Ambulance",
      phone: "108",
      icon: "🚑",
      desc: "Medical emergency",
    },
    {
      id: 3,
      name: "Fire",
      phone: "101",
      icon: "🚒",
      desc: "Fire emergency",
    },
    {
      id: 4,
      name: "Police",
      phone: "100",
      icon: "👮",
      desc: "Police help",
    },
  ];

  const [familyContacts, setFamilyContacts] = useState(() => {
    try {
      const saved = localStorage.getItem("civix_family_contacts");
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error("Error reading saved family contacts:", error);
      return [];
    }
  });

  const saveContactsToStorage = (contacts) => {
    setFamilyContacts(contacts);
    localStorage.setItem("civix_family_contacts", JSON.stringify(contacts));
  };

  const cleanPhoneNumber = (phone) => {
    return String(phone || "").replace(/[^\d+]/g, "");
  };

  const addFamilyMember = () => {
    if (!contactName.trim() || !contactPhone.trim()) {
      alert("Please enter family member name and phone number");
      return;
    }

    const cleanPhone = cleanPhoneNumber(contactPhone);

    if (cleanPhone.length < 10) {
      alert("Please enter a valid phone number");
      return;
    }

    const newContact = {
      id: Date.now(),
      name: contactName.trim(),
      phone: cleanPhone,
    };

    const updatedContacts = [newContact, ...familyContacts];

    saveContactsToStorage(updatedContacts);

    setContactName("");
    setContactPhone("");

    alert("Family member added successfully");
  };

  const deleteFamilyMember = (id) => {
    const updatedContacts = familyContacts.filter((person) => person.id !== id);
    saveContactsToStorage(updatedContacts);
  };

  const getLiveLocation = () => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve("Location not supported by this browser.");
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          const mapUrl = `https://www.google.com/maps?q=${lat},${lng}`;
          resolve(mapUrl);
        },
        () => {
          resolve("Location permission denied. Please share location manually.");
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  };

  const buildSOSMessage = (location) => {
    return `EMERGENCY SOS

I need urgent help. Please call me immediately or contact emergency services.

My live location:
${location}

Emergency numbers:
112 - National Emergency
108 - Ambulance
100 - Police
101 - Fire`;
  };

  const startEmergencySOS = async () => {
    if (familyContacts.length === 0) {
      alert("Please add at least one family member first");
      return;
    }

    setLoadingLocation(true);

    const location = await getLiveLocation();
    const sosMessage = buildSOSMessage(location);

    setLocationLink(location);
    setMessage(sosMessage);
    setLoadingLocation(false);

    alert(
      `Emergency SOS message generated.\nNow click "Call Primary Contact" to call ${familyContacts[0].name}.`
    );
  };

  const sendSMS = () => {
    if (familyContacts.length === 0) {
      alert("Please add at least one family member first");
      return;
    }

    if (!message) {
      alert("Please press Emergency SOS first to generate live location message");
      return;
    }

    const phoneNumbers = familyContacts
      .map((person) => cleanPhoneNumber(person.phone))
      .filter(Boolean)
      .join(",");

    window.location.href = `sms:${phoneNumbers}?body=${encodeURIComponent(
      message
    )}`;
  };

  const sendWhatsApp = () => {
    if (!message) {
      alert("Please press Emergency SOS first to generate live location message");
      return;
    }

    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank");
  };

  return (
    <div>
      <SectionTitle
        title="Smart Emergency SOS"
        desc="Call family and emergency services. Send SMS/WhatsApp alert with live location."
      />

      <div className="mega-sos-card">
        <div className="sos-pulse-circle">
          <span>🚨</span>
        </div>

        <h2>Emergency SOS</h2>

        <p>
          Press this button during danger. It will get your live location and
          generate an emergency message. Then use the call button to call your
          primary family contact.
        </p>

        <button
          type="button"
          className="mega-sos-btn"
          onClick={startEmergencySOS}
          disabled={loadingLocation}
        >
          {loadingLocation ? "GETTING LIVE LOCATION..." : "EMERGENCY SOS"}
        </button>

        {familyContacts.length > 0 && (
          <a
            className="call-primary-btn"
            href={`tel:${cleanPhoneNumber(familyContacts[0].phone)}`}
          >
            📞 Call Primary Contact
          </a>
        )}

        <div className="sos-action-row">
          <button type="button" className="sms-btn" onClick={sendSMS}>
            Send SMS With Location
          </button>

          <button type="button" className="whatsapp-btn" onClick={sendWhatsApp}>
            Send WhatsApp With Location
          </button>
        </div>
      </div>

      <div className="emergency-panel">
        <h3>Add Family Member</h3>

        <div className="form-grid">
          <input
            className="input-box"
            placeholder="Family member name, example: Father"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
          />

          <input
            className="input-box"
            placeholder="Phone number, example: 9876543210"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
          />
        </div>

        <button type="button" className="primary-btn" onClick={addFamilyMember}>
          Add Family Member
        </button>
      </div>

      <h2 className="section-title">Family Emergency Contacts</h2>

      {familyContacts.length > 0 ? (
        <div className="places-grid">
          {familyContacts.map((person, index) => (
            <div className="place-card emergency-card" key={person.id}>
              <h3>
                {person.name}{" "}
                {index === 0 && <span className="main-contact">Primary</span>}
              </h3>

              <p>Phone: {person.phone}</p>

              <a
                className="call-btn"
                href={`tel:${cleanPhoneNumber(person.phone)}`}
              >
                📞 Call Now
              </a>

              <button
                type="button"
                className="delete-btn"
                onClick={() => deleteFamilyMember(person.id)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-box">
          Add at least one family member to activate Emergency SOS.
        </div>
      )}

      <h2 className="section-title">Emergency Services</h2>

      <div className="places-grid">
        {emergencyServices.map((service) => (
          <div className="place-card emergency-card" key={service.id}>
            <div className="emergency-service-icon">{service.icon}</div>

            <h3>{service.name}</h3>
            <p>Phone: {service.phone}</p>
            <p>{service.desc}</p>

            <a
              className="call-btn emergency-call-btn"
              href={`tel:${cleanPhoneNumber(service.phone)}`}
            >
              📞 Call Now
            </a>
          </div>
        ))}
      </div>

      {locationLink && (
        <div className="result-box">
          <h3>Live Location Link</h3>
          <p>{locationLink}</p>
        </div>
      )}

      {message && (
        <div className="result-box">
          <h3>Generated SOS Message</h3>
          <pre>{message}</pre>
        </div>
      )}
    </div>
  );
}

function SchemesFinder() {
  const [activeSchemeTab, setActiveSchemeTab] = useState("all");
  const [searchScheme, setSearchScheme] = useState("");
  const [need, setNeed] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const schemeCategories = [
    { id: "all", name: "All" },
    { id: "education", name: "Education" },
    { id: "health", name: "Health" },
    { id: "farmer", name: "Farmer" },
    { id: "housing", name: "Housing" },
    { id: "employment", name: "Employment" },
    { id: "women", name: "Women" },
    { id: "central", name: "Central Government Schemes" },
    { id: "urban", name: "Urban Services" },
  ];

  const schemes = [
    {
      title: "myScheme Portal",
      category: "all",
      tag: "All Citizens",
      benefit: "Find government schemes based on profile and eligibility.",
      eligibility:
        "Any Indian citizen can search schemes by category, state, age, income, occupation, and need.",
      guidelines:
        "Use this as the main verified scheme finder. Enter citizen details and check eligibility before applying.",
      applyLink: "https://www.myscheme.gov.in/",
      officialLink: "https://www.myscheme.gov.in/",
      buttonText: "Find Schemes",
    },

    {
      title: "National Scholarship Portal",
      category: "education",
      tag: "Students",
      benefit:
        "Central and state scholarships for eligible students from one portal.",
      eligibility:
        "Students based on course, category, income, merit, and scholarship-specific rules.",
      guidelines:
        "Keep Aadhaar/OTR, marks card, income certificate, bank details, caste certificate if applicable, and bonafide certificate ready.",
      applyLink: "https://scholarships.gov.in/",
      officialLink: "https://scholarships.gov.in/",
      buttonText: "Apply Scholarship",
    },

    {
      title: "PM-KISAN Samman Nidhi",
      category: "farmer",
      tag: "Farmers",
      benefit:
        "Income support for eligible landholding farmer families.",
      eligibility:
        "Eligible landholding farmer families as per PM-KISAN rules and exclusion criteria.",
      guidelines:
        "Verify Aadhaar, land records, bank account, mobile number, and farmer registration before applying.",
      applyLink: "https://pmkisan.gov.in/",
      officialLink: "https://pmkisan.gov.in/",
      buttonText: "Open PM-KISAN",
    },

    {
      title: "Ayushman Bharat PM-JAY",
      category: "health",
      tag: "Health",
      benefit:
        "Health coverage support and access to empanelled hospitals for eligible families.",
      eligibility:
        "Eligibility depends on the official PM-JAY beneficiary database.",
      guidelines:
        "Use the official beneficiary portal to check eligibility using Aadhaar, mobile number, ration card, or family ID if applicable.",
      applyLink: "https://beneficiary.nha.gov.in/",
      officialLink: "https://nha.gov.in/",
      buttonText: "Check Beneficiary",
    },

    {
      title: "Pradhan Mantri Awas Yojana Urban",
      category: "housing",
      tag: "Housing",
      benefit:
        "Housing support for eligible urban families.",
      eligibility:
        "Urban poor, EWS, LIG, and MIG categories depending on current PMAY Urban rules.",
      guidelines:
        "Check eligibility using Aadhaar, income proof, bank details, property documents if applicable, and address proof.",
      applyLink: "https://pmay-urban.gov.in/",
      officialLink: "https://pmay-urban.gov.in/",
      buttonText: "Open PMAY Urban",
    },

    {
      title: "National Career Service",
      category: "employment",
      tag: "Jobs",
      benefit:
        "Job search, career services, skill support, employer connection, and career guidance.",
      eligibility:
        "Job seekers, students, employers, counsellors, and skill providers.",
      guidelines:
        "Create a profile with mobile number, email, education details, resume, and skill details.",
      applyLink: "https://www.ncs.gov.in/",
      officialLink: "https://www.ncs.gov.in/",
      buttonText: "Find Jobs",
    },

    {
      title: "Skill India Digital Hub",
      category: "employment",
      tag: "Skills",
      benefit:
        "Skill courses, digital learning, training, and career development support.",
      eligibility:
        "Students, job seekers, workers, and citizens interested in skill training.",
      guidelines:
        "Use mobile number and education/skill details. Aadhaar may be required for some programs.",
      applyLink: "https://www.skillindiadigital.gov.in/",
      officialLink: "https://www.skillindiadigital.gov.in/",
      buttonText: "Learn Skills",
    },

    {
      title: "Women & Child Development Schemes",
      category: "women",
      tag: "Women",
      benefit:
        "Women, child welfare, nutrition, safety, and support-related schemes.",
      eligibility:
        "Women, children, mothers, and families depending on scheme-specific rules.",
      guidelines:
        "Use myScheme category search first and verify final eligibility on the official ministry portal.",
      applyLink: "https://www.myscheme.gov.in/",
      officialLink: "https://wcd.gov.in/",
      buttonText: "View Schemes",
    },

    // =========================
    // 15 CENTRAL GOVERNMENT SCHEMES
    // =========================

    {
      title: "Central Schemes Search - myScheme",
      category: "central",
      tag: "Central Scheme",
      benefit:
        "Search central government schemes from one official scheme discovery platform.",
      eligibility:
        "Citizens can search according to age, income, occupation, state, category, and need.",
      guidelines:
        "Use this first when you are not sure which exact central scheme applies to the user.",
      applyLink: "https://www.myscheme.gov.in/",
      officialLink: "https://www.myscheme.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "National Portal of India - Government Schemes",
      category: "central",
      tag: "Central Scheme",
      benefit:
        "Gateway to government services, official information, and scheme search.",
      eligibility:
        "All citizens looking for verified government services and scheme information.",
      guidelines:
        "Use for official government scheme discovery and cross-checking portal links.",
      applyLink: "https://www.india.gov.in/",
      officialLink: "https://www.india.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "UMANG Government Services",
      category: "central",
      tag: "Central Scheme",
      benefit:
        "Single platform for many central and state government digital services.",
      eligibility:
        "Any citizen using supported online government services.",
      guidelines:
        "Use mobile number/login and select the required department or scheme service.",
      applyLink: "https://web.umang.gov.in/",
      officialLink: "https://web.umang.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "PM-KISAN",
      category: "central",
      tag: "Central Scheme",
      benefit:
        "Income support for eligible farmer families.",
      eligibility:
        "Eligible landholding farmer families as per official exclusion criteria.",
      guidelines:
        "Check beneficiary status, Aadhaar linking, land details, and bank account before applying.",
      applyLink: "https://pmkisan.gov.in/",
      officialLink: "https://pmkisan.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "Ayushman Bharat PM-JAY",
      category: "central",
      tag: "Central Scheme",
      benefit:
        "Health assurance support for eligible families.",
      eligibility:
        "Eligibility depends on PM-JAY beneficiary database.",
      guidelines:
        "Check eligibility only through official NHA/beneficiary portal and confirm hospital empanelment.",
      applyLink: "https://beneficiary.nha.gov.in/",
      officialLink: "https://nha.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "National Scholarship Portal",
      category: "central",
      tag: "Central Scheme",
      benefit:
        "Central and state scholarship applications for students.",
      eligibility:
        "Depends on scholarship type, course, income, category, and academic performance.",
      guidelines:
        "Use official NSP login/OTR and upload correct education, income, bank, and identity documents.",
      applyLink: "https://scholarships.gov.in/",
      officialLink: "https://scholarships.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "Pradhan Mantri Jan Dhan Yojana",
      category: "central",
      tag: "Central Scheme",
      benefit:
        "Financial inclusion through bank account access and related financial services.",
      eligibility:
        "Citizens needing basic banking access and financial inclusion benefits.",
      guidelines:
        "Visit the official portal and complete bank KYC with Aadhaar, address proof, mobile number, and identity proof.",
      applyLink: "https://pmjdy.gov.in/",
      officialLink: "https://pmjdy.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "PM Ujjwala Yojana",
      category: "central",
      tag: "Central Scheme",
      benefit:
        "LPG connection support for eligible households.",
      eligibility:
        "Eligible women from poor households as per official scheme criteria.",
      guidelines:
        "Keep Aadhaar, ration card, bank account, address proof, and LPG KYC details ready.",
      applyLink: "https://www.pmuy.gov.in/",
      officialLink: "https://www.pmuy.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "Digital India",
      category: "central",
      tag: "Central Scheme",
      benefit:
        "Digital governance, digital infrastructure, and online public services.",
      eligibility:
        "Citizens, students, entrepreneurs, businesses, and government service users.",
      guidelines:
        "Use official Digital India resources and connect to relevant digital public services from the portal.",
      applyLink: "https://www.digitalindia.gov.in/",
      officialLink: "https://www.digitalindia.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "Startup India",
      category: "central",
      tag: "Central Scheme",
      benefit:
        "Startup recognition, resources, learning, funding information, and ecosystem support.",
      eligibility:
        "Startups and entrepreneurs meeting official recognition criteria.",
      guidelines:
        "Register using business details, founder details, PAN, startup description, and required documents.",
      applyLink: "https://www.startupindia.gov.in/",
      officialLink: "https://www.startupindia.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "Skill India Digital",
      category: "central",
      tag: "Central Scheme",
      benefit:
        "Skill training, digital learning, certification, and career development.",
      eligibility:
        "Students, job seekers, workers, and citizens looking for skill development.",
      guidelines:
        "Create learner profile and choose courses based on skill interest, location, and career target.",
      applyLink: "https://www.skillindiadigital.gov.in/",
      officialLink: "https://www.skillindiadigital.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "National Career Service",
      category: "central",
      tag: "Central Scheme",
      benefit:
        "Jobs, career counselling, employer connection, job fairs, and employment services.",
      eligibility:
        "Students, job seekers, employers, counsellors, and skill providers.",
      guidelines:
        "Register with correct education, resume, experience, skill, and location details.",
      applyLink: "https://www.ncs.gov.in/",
      officialLink: "https://www.ncs.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "eShram Portal",
      category: "central",
      tag: "Central Scheme",
      benefit:
        "National database and support ecosystem for unorganised workers.",
      eligibility:
        "Unorganised workers as per official eShram criteria.",
      guidelines:
        "Register with Aadhaar-linked mobile number, occupation details, bank details, and worker information.",
      applyLink: "https://eshram.gov.in/",
      officialLink: "https://eshram.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "PM Vishwakarma",
      category: "central",
      tag: "Central Scheme",
      benefit:
        "Support for traditional artisans and craftspeople through recognition, training, toolkit, and credit support.",
      eligibility:
        "Traditional artisans/craftspeople covered under official PM Vishwakarma categories.",
      guidelines:
        "Check official portal for eligible trades, Aadhaar, bank account, occupation proof, and local verification requirements.",
      applyLink: "https://pmvishwakarma.gov.in/",
      officialLink: "https://pmvishwakarma.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "Pradhan Mantri Bhartiya Janaushadhi Pariyojana",
      category: "central",
      tag: "Central Scheme",
      benefit:
        "Affordable generic medicines through Janaushadhi Kendras.",
      eligibility:
        "Citizens seeking affordable medicines and applicants eligible to open Janaushadhi Kendras as per rules.",
      guidelines:
        "Use official portal to find stores, scheme details, product list, and application rules.",
      applyLink: "https://janaushadhi.gov.in/",
      officialLink: "https://janaushadhi.gov.in/",
      buttonText: "Open Guidelines",
    },

    // =========================
    // 15 URBAN SERVICES
    // =========================

    {
      title: "Ministry of Housing and Urban Affairs",
      category: "urban",
      tag: "Urban Service",
      benefit:
        "Main official ministry portal for urban development, housing, missions, and public service information.",
      eligibility:
        "Urban citizens, municipalities, urban local bodies, and stakeholders.",
      guidelines:
        "Use this as the primary official source for urban service schemes and mission updates.",
      applyLink: "https://mohua.gov.in/",
      officialLink: "https://mohua.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "PMAY Urban",
      category: "urban",
      tag: "Urban Service",
      benefit:
        "Housing support for eligible urban citizens and families.",
      eligibility:
        "Urban poor, EWS, LIG, and MIG categories depending on official scheme rules.",
      guidelines:
        "Verify eligibility through official PMAY Urban portal and keep Aadhaar, income proof, bank details, and address proof ready.",
      applyLink: "https://pmay-urban.gov.in/",
      officialLink: "https://pmay-urban.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "PMAY Urban MIS",
      category: "urban",
      tag: "Urban Service",
      benefit:
        "Mission information and beneficiary/service tracking related to PMAY Urban.",
      eligibility:
        "Applicants and stakeholders under PMAY Urban.",
      guidelines:
        "Use official MIS portal for PMAY Urban information, but verify final rules on the main PMAY Urban portal also.",
      applyLink: "https://pmaymis.gov.in/",
      officialLink: "https://pmaymis.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "Swachh Bharat Mission Urban",
      category: "urban",
      tag: "Urban Service",
      benefit:
        "Urban sanitation, solid waste management, cleanliness, and garbage-free city mission.",
      eligibility:
        "Urban citizens, ULBs, municipalities, and city sanitation stakeholders.",
      guidelines:
        "Use for urban cleanliness mission details and citizen/ULB sanitation service information.",
      applyLink: "https://sbmurban.org/",
      officialLink: "https://sbmurban.org/",
      buttonText: "Open Guidelines",
    },

    {
      title: "Smart Cities Mission",
      category: "urban",
      tag: "Urban Service",
      benefit:
        "Smart urban infrastructure, city governance, technology, mobility, and public service improvement projects.",
      eligibility:
        "Citizens and stakeholders in cities covered under Smart Cities Mission.",
      guidelines:
        "Use the mission portal to check city projects, dashboards, and official urban innovation information.",
      applyLink: "https://smartcities.gov.in/",
      officialLink: "https://smartcities.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "DAY-NULM",
      category: "urban",
      tag: "Urban Service",
      benefit:
        "Livelihood, skill training, self-employment, shelter, and street vendor support for urban poor citizens.",
      eligibility:
        "Urban poor citizens, self-help groups, street vendors, and eligible urban workers.",
      guidelines:
        "Use official NULM portal and local urban authority guidance for application and eligibility.",
      applyLink: "https://nulm.gov.in/",
      officialLink: "https://nulm.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "PM SVANidhi",
      category: "urban",
      tag: "Urban Service",
      benefit:
        "Micro-credit and support for eligible street vendors.",
      eligibility:
        "Street vendors as per PM SVANidhi and local urban body verification rules.",
      guidelines:
        "Check vendor eligibility, Aadhaar, mobile number, bank account, and local body verification before applying.",
      applyLink: "https://pmsvanidhi.mohua.gov.in/",
      officialLink: "https://pmsvanidhi.mohua.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "AMRUT 2.0",
      category: "urban",
      tag: "Urban Service",
      benefit:
        "Urban water supply, sewerage, septage management, water security, and urban infrastructure support.",
      eligibility:
        "Citizens and urban local bodies covered under AMRUT mission cities.",
      guidelines:
        "Use the official AMRUT/MoHUA portal for mission guidelines, city coverage, and updates.",
      applyLink: "https://amrut.mohua.gov.in/",
      officialLink: "https://mohua.gov.in/cms/amrut.php",
      buttonText: "Open Guidelines",
    },

    {
      title: "National Urban Digital Mission",
      category: "urban",
      tag: "Urban Service",
      benefit:
        "Digital infrastructure for urban governance and digital citizen service delivery.",
      eligibility:
        "Urban local bodies, citizens, state/UT agencies, and digital governance stakeholders.",
      guidelines:
        "Use the official NUDM portal for urban digital service standards, platforms, and mission details.",
      applyLink: "https://www.nudm.mohua.gov.in/",
      officialLink: "https://www.nudm.mohua.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "MoHUA Mission Dashboard",
      category: "urban",
      tag: "Urban Service",
      benefit:
        "Dashboard for urban mission progress including Smart Cities, AMRUT, PMAY Urban, and other missions.",
      eligibility:
        "Citizens, students, researchers, urban planners, and public stakeholders.",
      guidelines:
        "Use for viewing mission status and progress, not as the final application portal.",
      applyLink: "https://dashboard.mohua.gov.in/",
      officialLink: "https://dashboard.mohua.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "Urban Transport - MoHUA",
      category: "urban",
      tag: "Urban Service",
      benefit:
        "Urban mobility, public transport, metro, and transport policy information.",
      eligibility:
        "Urban citizens, transport users, city planners, and public agencies.",
      guidelines:
        "Use MoHUA portal for verified urban transport information and official updates.",
      applyLink: "https://mohua.gov.in/",
      officialLink: "https://mohua.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "Urban Local Body Services - India Portal",
      category: "urban",
      tag: "Urban Service",
      benefit:
        "Access official government service links related to municipalities, local bodies, and citizen services.",
      eligibility:
        "Citizens searching for verified local body services.",
      guidelines:
        "Use India.gov.in as a gateway, then select the exact state/city service portal required.",
      applyLink: "https://www.india.gov.in/",
      officialLink: "https://www.india.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "Urban Services on UMANG",
      category: "urban",
      tag: "Urban Service",
      benefit:
        "Access supported government services through the UMANG web platform.",
      eligibility:
        "Citizens using supported urban or government services available through UMANG.",
      guidelines:
        "Login to UMANG and search for the required urban service, department, or scheme.",
      applyLink: "https://web.umang.gov.in/",
      officialLink: "https://web.umang.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "CPHEEO - Urban Water and Sanitation Guidance",
      category: "urban",
      tag: "Urban Service",
      benefit:
        "Technical guidance and information related to urban water supply, sanitation, and public health engineering.",
      eligibility:
        "Urban local bodies, engineers, students, and citizens studying urban service systems.",
      guidelines:
        "Use as a reference for technical urban service guidelines, not as a direct benefit application portal.",
      applyLink: "https://cpheeo.gov.in/",
      officialLink: "https://cpheeo.gov.in/",
      buttonText: "Open Guidelines",
    },

    {
      title: "NIUA - Urban Knowledge and Research",
      category: "urban",
      tag: "Urban Service",
      benefit:
        "Urban planning, policy, digital governance, capacity building, and research resources.",
      eligibility:
        "Students, researchers, urban planners, city officials, and citizens interested in urban development.",
      guidelines:
        "Use for urban knowledge, policy resources, and project references linked with urban development.",
      applyLink: "https://niua.in/",
      officialLink: "https://niua.in/",
      buttonText: "Open Guidelines",
    },
  ];

  const filteredSchemes = schemes.filter((scheme) => {
    const matchesTab =
      activeSchemeTab === "all" ||
      scheme.category === activeSchemeTab ||
      scheme.category === "all";

    const search = searchScheme.toLowerCase();

    const matchesSearch =
      scheme.title.toLowerCase().includes(search) ||
      scheme.benefit.toLowerCase().includes(search) ||
      scheme.eligibility.toLowerCase().includes(search) ||
      scheme.guidelines.toLowerCase().includes(search) ||
      scheme.tag.toLowerCase().includes(search);

    return matchesTab && matchesSearch;
  });

  const findSchemes = async () => {
    if (!need.trim()) {
      alert("Enter your need");
      return;
    }

    setLoading(true);
    setAnswer("");

    try {
      const prompt = `Suggest Indian government schemes for this citizen need: ${need}. Give scheme name, eligibility, benefits, official guidelines, official portal name, and how to apply. Include central government schemes and urban services if relevant. Tell the user to verify on myScheme.gov.in, UMANG, MoHUA, India.gov.in, or the official government portal.`;

      const res = await fetch(
        `${API_BASE}/ai-guidance?query=${encodeURIComponent(prompt)}`
      );

      const data = await res.json();
      setAnswer(data.answer || data.error || "No schemes found.");
    } catch {
      setAnswer("Backend connection error. Start FastAPI backend first.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <SectionTitle
        title="Government Schemes & Benefits"
        desc="Search official schemes, central government schemes, urban services, benefits, eligibility, and guidelines."
      />

      <div className="scheme-tabs">
        {schemeCategories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={
              activeSchemeTab === category.id
                ? "scheme-tab active"
                : "scheme-tab"
            }
            onClick={() => setActiveSchemeTab(category.id)}
          >
            {category.name}
          </button>
        ))}
      </div>

      <input
        className="input-box"
        placeholder="Search schemes, example: scholarship, farmer, health, housing, urban, PMAY, Digital India"
        value={searchScheme}
        onChange={(e) => setSearchScheme(e.target.value)}
        style={{ marginBottom: "20px" }}
      />

      <div className="schemes-grid">
        {filteredSchemes.map((scheme, index) => (
          <div className="scheme-card" key={`${scheme.title}-${index}`}>
            <div className="scheme-card-top">
              <span className="scheme-tag">{scheme.tag}</span>
              <span className="scheme-category">
                {
                  schemeCategories.find((cat) => cat.id === scheme.category)
                    ?.name
                }
              </span>
            </div>

            <h3>{scheme.title}</h3>

            <p>
              <strong>Benefit:</strong> {scheme.benefit}
            </p>

            <p>
              <strong>Eligibility:</strong> {scheme.eligibility}
            </p>

            <p>
              <strong>Guidelines:</strong> {scheme.guidelines}
            </p>

            <div className="scheme-actions">
              <a
                href={scheme.applyLink}
                target="_blank"
                rel="noreferrer"
                className="apply-link"
              >
                {scheme.buttonText}
              </a>

              <a
                href={scheme.officialLink}
                target="_blank"
                rel="noreferrer"
                className="official-link"
              >
                Official Website
              </a>
            </div>
          </div>
        ))}
      </div>

      {filteredSchemes.length === 0 && (
        <div className="empty-box">
          No schemes found. Try searching student, farmer, health, job, housing,
          central, urban, PMAY, UMANG, or Digital India.
        </div>
      )}

      <div className="ai-scheme-box">
        <h3>AI Scheme Helper</h3>
        <p>
          Describe your situation and Aidoryx will suggest possible schemes.
          Always verify final eligibility on myScheme, UMANG, MoHUA, India.gov.in,
          or the official government portal.
        </p>

        <textarea
          className="input-area"
          rows={4}
          placeholder="Example: I am a student from a low-income family and I need scholarship support"
          value={need}
          onChange={(e) => setNeed(e.target.value)}
        />

        <button className="primary-btn" onClick={findSchemes} disabled={loading}>
          {loading ? "Finding..." : "Ask AI for Scheme Suggestions"}
        </button>

        {answer && (
          <div className="result-box">
            <h3>AI Suggested Schemes</h3>
            <p>{answer}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function JobsAndSkills() {
  const [activeJobTab, setActiveJobTab] = useState("all");
  const [searchJob, setSearchJob] = useState("");
  const [skill, setSkill] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const jobCategories = [
    { id: "all", name: "All" },
    { id: "ai", name: "AI / ML" },
    { id: "web", name: "Web Dev" },
    { id: "data", name: "Data" },
    { id: "cyber", name: "Cybersecurity" },
    { id: "digital", name: "Digital Jobs" },
    { id: "govt", name: "Govt / Internship" },
  ];

  const careerCards = [
    {
      title: "AI / ML Engineer",
      category: "ai",
      level: "Advanced",
      salary: "High growth role",
      skills:
        "Python, Machine Learning, Deep Learning, NLP, LLM APIs, Vector DB, MLOps",
      roadmap:
        "Learn Python → NumPy/Pandas → ML algorithms → Deep Learning → LLM APIs → Build AI projects",
      projects:
        "AI chatbot, hallucination detector, resume screener, image classifier, recommendation system",
      courseLink: "https://www.skillindiadigital.gov.in/courses",
      jobLink: "https://www.ncs.gov.in/",
      internshipLink: "https://internship.aicte-india.org/",
    },
    {
      title: "Frontend Developer",
      category: "web",
      level: "Beginner Friendly",
      salary: "Good entry-level role",
      skills:
        "HTML, CSS, JavaScript, React, Tailwind, API integration, GitHub",
      roadmap:
        "HTML/CSS → JavaScript → React → API integration → UI projects → Deploy on Vercel/Netlify",
      projects:
        "Portfolio website, citizen service dashboard, weather app, complaint app, map app",
      courseLink: "https://www.skillindiadigital.gov.in/courses",
      jobLink: "https://www.ncs.gov.in/",
      internshipLink: "https://internship.aicte-india.org/",
    },
    {
      title: "Backend Developer",
      category: "web",
      level: "Intermediate",
      salary: "Strong demand",
      skills:
        "Python/FastAPI, Node.js, REST APIs, SQL, authentication, deployment",
      roadmap:
        "Python/JS basics → APIs → Databases → Auth → Cloud deployment → Production backend",
      projects:
        "Complaint API, emergency alert backend, job portal API, scheme finder API, authentication system",
      courseLink: "https://www.skillindiadigital.gov.in/courses",
      jobLink: "https://www.ncs.gov.in/",
      internshipLink: "https://internship.aicte-india.org/",
    },
    {
      title: "Data Analyst",
      category: "data",
      level: "Beginner Friendly",
      salary: "Good for freshers",
      skills:
        "Excel, SQL, Python, Pandas, Power BI, statistics, dashboarding",
      roadmap:
        "Excel → SQL → Python Pandas → Power BI → Case studies → Dashboard portfolio",
      projects:
        "Sales dashboard, government scheme dashboard, hospital data analysis, job market analysis",
      courseLink: "https://www.skillindiadigital.gov.in/courses",
      jobLink: "https://www.ncs.gov.in/",
      internshipLink: "https://internship.aicte-india.org/",
    },
    {
      title: "Data Scientist",
      category: "data",
      level: "Advanced",
      salary: "High package potential",
      skills:
        "Python, statistics, ML, SQL, data visualization, model evaluation",
      roadmap:
        "Python → Statistics → SQL → ML → Model deployment → Real-world datasets",
      projects:
        "Disease prediction, crop prediction, fraud detection, customer churn prediction",
      courseLink: "https://www.skillindiadigital.gov.in/courses",
      jobLink: "https://www.ncs.gov.in/",
      internshipLink: "https://internship.aicte-india.org/",
    },
    {
      title: "Cybersecurity Analyst",
      category: "cyber",
      level: "Intermediate",
      salary: "High demand security role",
      skills:
        "Networking, Linux, security basics, OWASP, SIEM, ethical hacking basics",
      roadmap:
        "Networking → Linux → Web security → OWASP → Labs → Security monitoring",
      projects:
        "Phishing awareness tool, vulnerability scanner demo, password strength checker, security dashboard",
      courseLink: "https://www.skillindiadigital.gov.in/courses",
      jobLink: "https://www.ncs.gov.in/",
      internshipLink: "https://internship.aicte-india.org/",
    },
    {
      title: "Digital Marketing Executive",
      category: "digital",
      level: "Beginner Friendly",
      salary: "Good non-coding role",
      skills:
        "SEO, social media, content writing, Google Analytics, ads basics, Canva",
      roadmap:
        "Marketing basics → SEO → Social media → Analytics → Campaign projects → Portfolio",
      projects:
        "Instagram campaign, SEO blog, local business marketing plan, analytics report",
      courseLink: "https://www.skillindiadigital.gov.in/courses",
      jobLink: "https://www.ncs.gov.in/",
      internshipLink: "https://internship.aicte-india.org/",
    },
    {
      title: "Government Jobs / Apprenticeship",
      category: "govt",
      level: "Student / Fresher",
      salary: "Depends on role",
      skills:
        "Aptitude, communication, computer basics, domain skills, exam preparation",
      roadmap:
        "Choose sector → Check eligibility → Prepare documents → Apply on official portal → Track application",
      projects:
        "Resume, certificates, skill course completion, internship proof, portfolio",
      courseLink: "https://www.skillindiadigital.gov.in/courses",
      jobLink: "https://www.ncs.gov.in/",
      internshipLink: "https://www.apprenticeshipindia.gov.in/",
    },
  ];

  const filteredCareers = careerCards.filter((career) => {
    const matchesTab =
      activeJobTab === "all" || career.category === activeJobTab;

    const search = searchJob.toLowerCase();

    const matchesSearch =
      career.title.toLowerCase().includes(search) ||
      career.skills.toLowerCase().includes(search) ||
      career.roadmap.toLowerCase().includes(search) ||
      career.projects.toLowerCase().includes(search);

    return matchesTab && matchesSearch;
  });

  const getCareer = async () => {
    if (!skill.trim()) {
      alert("Enter your skill or interest");
      return;
    }

    setLoading(true);
    setAnswer("");

    try {
      const prompt = `Give job roles and skill roadmap for: ${skill}. Include suitable jobs, 3-month roadmap, skills to learn, beginner projects, resume tips, and official Indian portals like National Career Service, Skill India Digital Hub, AICTE Internship Portal, and Apprenticeship India where relevant.`;

      const res = await fetch(
        `${API_BASE}/ai-guidance?query=${encodeURIComponent(prompt)}`
      );

      const data = await res.json();
      setAnswer(data.answer || data.error || "No response received.");
    } catch {
      setAnswer("Backend connection error. Start FastAPI backend first.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <SectionTitle
        title="Jobs & Skills Dashboard"
        desc="Explore career paths, skills, roadmaps, projects, courses, internships, and job apply links."
      />

      <div className="job-tabs">
        {jobCategories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={
              activeJobTab === category.id ? "job-tab active" : "job-tab"
            }
            onClick={() => setActiveJobTab(category.id)}
          >
            {category.name}
          </button>
        ))}
      </div>

      <input
        className="input-box"
        placeholder="Search career, example: AI, Python, React, Data, Cybersecurity"
        value={searchJob}
        onChange={(e) => setSearchJob(e.target.value)}
        style={{ marginBottom: "20px" }}
      />

      <div className="jobs-grid">
        {filteredCareers.map((career, index) => (
          <div className="job-card" key={`${career.title}-${index}`}>
            <div className="job-card-top">
              <span className="job-tag">{career.category}</span>
              <span className="job-level">{career.level}</span>
            </div>

            <h3>{career.title}</h3>

            <p>
              <strong>Opportunity:</strong> {career.salary}
            </p>

            <p>
              <strong>Skills:</strong> {career.skills}
            </p>

            <p>
              <strong>Roadmap:</strong> {career.roadmap}
            </p>

            <p>
              <strong>Projects:</strong> {career.projects}
            </p>

            <div className="job-actions">
              <a
                href={career.courseLink}
                target="_blank"
                rel="noreferrer"
                className="course-link"
              >
                Learn Skills
              </a>

              <a
                href={career.jobLink}
                target="_blank"
                rel="noreferrer"
                className="job-link"
              >
                Find Jobs
              </a>

              <a
                href={career.internshipLink}
                target="_blank"
                rel="noreferrer"
                className="internship-link"
              >
                Internships
              </a>
            </div>
          </div>
        ))}
      </div>

      {filteredCareers.length === 0 && (
        <div className="empty-box">
          No career found. Try searching Python, React, AI, data, cyber, or
          marketing.
        </div>
      )}

      <div className="job-portals-box">
        <h3>Official Career Portals</h3>

        <div className="portal-grid">
          <a href="https://www.ncs.gov.in/" target="_blank" rel="noreferrer">
            National Career Service
          </a>

          <a
            href="https://www.skillindiadigital.gov.in/courses"
            target="_blank"
            rel="noreferrer"
          >
            Skill India Courses
          </a>

          <a
            href="https://internship.aicte-india.org/"
            target="_blank"
            rel="noreferrer"
          >
            AICTE Internships
          </a>

          <a
            href="https://www.apprenticeshipindia.gov.in/"
            target="_blank"
            rel="noreferrer"
          >
            Apprenticeship India
          </a>

          <a
            href="https://nats.education.gov.in/"
            target="_blank"
            rel="noreferrer"
          >
            NATS Apprenticeship
          </a>
        </div>
      </div>

      <div className="ai-job-box">
        <h3>AI Career Helper</h3>
        <p>
          Enter your skills or interest. CivixAI will suggest jobs, roadmap,
          projects, and resume tips.
        </p>

        <input
          className="input-box"
          placeholder="Example: I know Python and I want AI engineering"
          value={skill}
          onChange={(e) => setSkill(e.target.value)}
        />

        <button className="primary-btn" onClick={getCareer} disabled={loading}>
          {loading ? "Generating..." : "Ask AI for Career Roadmap"}
        </button>

        {answer && (
          <div className="result-box">
            <h3>AI Career Guidance</h3>
            <p>{answer}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function LegalHelp() {
  const [activeLegalTab, setActiveLegalTab] = useState("all");
  const [searchLegal, setSearchLegal] = useState("");
  const [issue, setIssue] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const legalCategories = [
    { id: "all", name: "All" },
    { id: "consumer", name: "Consumer" },
    { id: "cyber", name: "Cyber Crime" },
    { id: "women", name: "Women Safety" },
    { id: "tenant", name: "Tenant / Landlord" },
    { id: "police", name: "Police / FIR" },
    { id: "court", name: "Court / Case Status" },
    { id: "legal-aid", name: "Free Legal Aid" },
  ];

  const legalCards = [
    {
      title: "Free Legal Aid through NALSA",
      category: "legal-aid",
      tag: "Free Legal Help",
      issue:
        "For people who cannot afford a lawyer or need legal service support.",
      steps:
        "Check eligibility, contact District Legal Services Authority, submit application, keep documents ready, track application.",
      documents:
        "Aadhaar, income proof, caste/disability certificate if applicable, case documents, FIR/court notice if available.",
      helpline: "15100",
      primaryLink: "https://nalsa.gov.in/",
      secondaryLink: "https://scourtapp.nic.in/lsams",
      primaryText: "Open NALSA",
      secondaryText: "Apply / Track Legal Aid",
    },
    {
      title: "Consumer Complaint",
      category: "consumer",
      tag: "Consumer Rights",
      issue:
        "For defective products, refund issues, online shopping fraud, service complaints, warranty problems.",
      steps:
        "Collect bill/payment proof, contact seller first, save chats/emails, lodge grievance on National Consumer Helpline.",
      documents:
        "Invoice, payment screenshot, order ID, warranty card, photos/videos, seller communication proof.",
      helpline: "1915",
      primaryLink: "https://consumerhelpline.gov.in/",
      secondaryLink:
        "https://services.india.gov.in/service/detail/register-a-consumer-complaint-with-national-consumer-helpline-nch-1",
      primaryText: "File Consumer Complaint",
      secondaryText: "Gov Service Details",
    },
    {
      title: "Cyber Crime Complaint",
      category: "cyber",
      tag: "Online Fraud",
      issue:
        "For UPI fraud, fake calls, social media harassment, hacking, identity theft, online blackmail, phishing.",
      steps:
        "Call 1930 immediately for financial fraud, freeze bank/card if needed, collect screenshots, report on cybercrime portal.",
      documents:
        "Transaction ID, UPI ID, phone number, screenshots, profile links, chat proof, bank SMS, email headers if available.",
      helpline: "1930",
      primaryLink: "https://cybercrime.gov.in/",
      secondaryLink: "https://i4c.mha.gov.in/ncrp.aspx",
      primaryText: "Report Cyber Crime",
      secondaryText: "About NCRP",
    },
    {
      title: "Women Safety and Assistance",
      category: "women",
      tag: "Women Help",
      issue:
        "For harassment, domestic violence, stalking, workplace harassment, abuse, unsafe situations.",
      steps:
        "If danger is immediate, call emergency number. Preserve evidence, contact women helpline/police, seek legal aid support.",
      documents:
        "ID proof, medical report if any, screenshots/call logs, witness details, written complaint, previous complaint proof.",
      helpline: "112 / 1091",
      primaryLink: "https://nalsa.gov.in/womens-assistance/",
      secondaryLink: "https://nalsa.gov.in/",
      primaryText: "NALSA Women Assistance",
      secondaryText: "Free Legal Aid",
    },
    {
      title: "Tenant / Landlord Issue",
      category: "tenant",
      tag: "Rent / Deposit",
      issue:
        "For deposit not returned, rent dispute, eviction pressure, repair issues, agreement problems.",
      steps:
        "Read rent agreement, collect payment proof, send written request, avoid verbal-only communication, seek local legal aid if dispute continues.",
      documents:
        "Rent agreement, rent receipts, deposit proof, WhatsApp/email chats, photos, owner/tenant ID details.",
      helpline: "Local DLSA / Police if threat",
      primaryLink: "https://nalsa.gov.in/",
      secondaryLink: "https://services.ecourts.gov.in/",
      primaryText: "Ask Free Legal Aid",
      secondaryText: "Check Court Services",
    },
    {
      title: "Police Complaint / FIR Awareness",
      category: "police",
      tag: "Police Help",
      issue:
        "For theft, assault, threats, missing items, harassment, fraud, local crime issues.",
      steps:
        "Write clear complaint, attach evidence, visit police station or official online portal if available, request acknowledgement.",
      documents:
        "ID proof, written complaint, evidence, photos/videos, witness details, transaction proof if fraud.",
      helpline: "112 / 100",
      primaryLink: "https://services.india.gov.in/",
      secondaryLink: "https://cybercrime.gov.in/",
      primaryText: "Find Govt Services",
      secondaryText: "Cyber FIR/Complaint",
    },
    {
      title: "Court Case Status",
      category: "court",
      tag: "eCourts",
      issue:
        "For checking case status, court orders, cause list, CNR number, court location.",
      steps:
        "Open eCourts, search by CNR/case number/party name, verify court, save/download order details.",
      documents:
        "CNR number, case number, party name, advocate name, FIR number if applicable.",
      helpline: "Court helpdesk / Lawyer",
      primaryLink: "https://services.ecourts.gov.in/",
      secondaryLink: "https://ecourts.gov.in/",
      primaryText: "Check Case Status",
      secondaryText: "Open eCourts",
    },
  ];

  const filteredLegalCards = legalCards.filter((card) => {
    const matchesTab =
      activeLegalTab === "all" || card.category === activeLegalTab;

    const search = searchLegal.toLowerCase();

    const matchesSearch =
      card.title.toLowerCase().includes(search) ||
      card.issue.toLowerCase().includes(search) ||
      card.steps.toLowerCase().includes(search) ||
      card.documents.toLowerCase().includes(search) ||
      card.tag.toLowerCase().includes(search);

    return matchesTab && matchesSearch;
  });

  const callHelpline = (number) => {
    const cleanNumber = String(number).split("/")[0].trim();
    Object.assign(window.location, { href: `tel:${cleanNumber}` });
  };

  const getLegalHelp = async () => {
    if (!issue.trim()) {
      alert("Enter your legal issue");
      return;
    }

    setLoading(true);
    setAnswer("");

    try {
      const prompt = `Give simple legal awareness guidance in India for this issue: ${issue}. Do not act as a lawyer. Give safe general steps, documents to collect, official portals/helplines where relevant, and when to contact police, NALSA, DLSA, consumer helpline, cybercrime portal, or a lawyer.`;

      const res = await fetch(
        `${API_BASE}/ai-guidance?query=${encodeURIComponent(prompt)}`
      );

      const data = await res.json();
      setAnswer(data.answer || data.error || "No response received.");
    } catch {
      setAnswer("Backend connection error. Start FastAPI backend first.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <SectionTitle
        title="Legal Help & Citizen Rights"
        desc="Get legal awareness, official complaint links, helplines, required documents, and safe next steps."
      />

      <div className="legal-warning">
        <strong>Important:</strong> This section gives general legal awareness
        only. For urgent danger, call emergency services. For case-specific
        advice, contact a lawyer or free legal aid authority.
      </div>

      <div className="legal-tabs">
        {legalCategories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={
              activeLegalTab === category.id
                ? "legal-tab active"
                : "legal-tab"
            }
            onClick={() => setActiveLegalTab(category.id)}
          >
            {category.name}
          </button>
        ))}
      </div>

      <input
        className="input-box"
        placeholder="Search legal help, example: cyber fraud, refund, rent, FIR, case status"
        value={searchLegal}
        onChange={(e) => setSearchLegal(e.target.value)}
        style={{ marginBottom: "20px" }}
      />

      <div className="legal-grid">
        {filteredLegalCards.map((card, index) => (
          <div className="legal-card" key={`${card.title}-${index}`}>
            <div className="legal-card-top">
              <span className="legal-tag">{card.tag}</span>
              <span className="legal-category">{card.category}</span>
            </div>

            <h3>{card.title}</h3>

            <p>
              <strong>Issue:</strong> {card.issue}
            </p>

            <p>
              <strong>Safe Steps:</strong> {card.steps}
            </p>

            <p>
              <strong>Documents:</strong> {card.documents}
            </p>

            <p>
              <strong>Helpline:</strong> {card.helpline}
            </p>

            <div className="legal-actions">
              <a
                href={card.primaryLink}
                target="_blank"
                rel="noreferrer"
                className="legal-primary-link"
              >
                {card.primaryText}
              </a>

              <a
                href={card.secondaryLink}
                target="_blank"
                rel="noreferrer"
                className="legal-secondary-link"
              >
                {card.secondaryText}
              </a>

              <button
                type="button"
                className="legal-call-btn"
                onClick={() => callHelpline(card.helpline)}
              >
                Call Helpline
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredLegalCards.length === 0 && (
        <div className="empty-box">
          No legal help card found. Try cyber, consumer, women, tenant, FIR, or
          court.
        </div>
      )}

      <div className="legal-portals-box">
        <h3>Important Official Legal Portals</h3>

        <div className="legal-portal-grid">
          <a href="https://nalsa.gov.in/" target="_blank" rel="noreferrer">
            NALSA Free Legal Aid
          </a>

          <a
            href="https://scourtapp.nic.in/lsams"
            target="_blank"
            rel="noreferrer"
          >
            Legal Aid Application / Tracking
          </a>

          <a
            href="https://services.ecourts.gov.in/"
            target="_blank"
            rel="noreferrer"
          >
            eCourts Case Status
          </a>

          <a href="https://cybercrime.gov.in/" target="_blank" rel="noreferrer">
            Cyber Crime Report
          </a>

          <a
            href="https://consumerhelpline.gov.in/"
            target="_blank"
            rel="noreferrer"
          >
            Consumer Helpline
          </a>

          <a href="https://services.india.gov.in/" target="_blank" rel="noreferrer">
            Govt Services Portal
          </a>
        </div>
      </div>

      <div className="ai-legal-box">
        <h3>AI Legal Awareness Helper</h3>
        <p>
          Describe your issue. CivixAI will suggest general legal awareness
          steps, documents, and official portals. It will not replace a lawyer.
        </p>

        <textarea
          className="input-area"
          rows={5}
          placeholder="Example: My landlord is not returning my deposit. What documents should I collect?"
          value={issue}
          onChange={(e) => setIssue(e.target.value)}
        />

        <button
          className="primary-btn"
          onClick={getLegalHelp}
          disabled={loading}
        >
          {loading ? "Generating..." : "Ask AI Legal Helper"}
        </button>

        {answer && (
          <div className="result-box">
            <h3>Legal Awareness Guidance</h3>
            <p>{answer}</p>
          </div>
        )}
      </div>
    </div>
  );
}


function PrivateSector() {
  const [selectedCategory, setSelectedCategory] = useState("Health");

  const makeLinks = (items) =>
    items.map(([name, url]) => ({
      name,
      url,
      description: "Open the official HTTPS website for this service.",
    }));

  const privateSectorData = {
    Health: makeLinks([
      ["Apollo Hospitals", "https://www.apollohospitals.com/"],
      ["Fortis Healthcare", "https://www.fortishealthcare.com/"],
      ["Manipal Hospitals", "https://www.manipalhospitals.com/"],
      ["Narayana Health", "https://www.narayanahealth.org/"],
      ["Aster Hospitals", "https://www.asterhospitals.in/"],
      ["Max Healthcare", "https://www.maxhealthcare.in/"],
      ["CARE Hospitals", "https://www.carehospitals.com/"],
      ["Cloudnine Hospitals", "https://www.cloudninecare.com/"],
      ["Rainbow Children's Hospital", "https://www.rainbowhospitals.in/"],
      ["Sakra World Hospital", "https://www.sakraworldhospital.com/"],
      ["Practo", "https://www.practo.com/"],
      ["Tata 1mg", "https://www.1mg.com/"],
      ["PharmEasy", "https://pharmeasy.in/"],
      ["Netmeds", "https://www.netmeds.com/"],
      ["Apollo 24/7", "https://www.apollo247.com/"],
      ["MediBuddy", "https://www.medibuddy.in/"],
      ["Healthians", "https://www.healthians.com/"],
      ["Redcliffe Labs", "https://redcliffelabs.com/"],
      ["Portea", "https://www.portea.com/"],
      ["Mfine", "https://www.mfine.co/"],
      ["Lybrate", "https://www.lybrate.com/"],
      ["Dr Lal PathLabs", "https://www.lalpathlabs.com/"],
      ["Metropolis Healthcare", "https://www.metropolisindia.com/"],
      ["SRL Diagnostics", "https://www.srlworld.com/"],
      ["Thyrocare", "https://www.thyrocare.com/"],
      ["MedPlus Mart", "https://www.medplusmart.com/"],
      ["Wellness Forever", "https://www.wellnessforever.com/"],
      ["HCG Oncology", "https://www.hcgoncology.com/"],
      ["Yashoda Hospitals", "https://www.yashodahospitals.com/"],
      ["KIMS Hospitals", "https://www.kimshospitals.com/"],
    ]),

    Banking: makeLinks([
      ["State Bank of India", "https://sbi.co.in/"],
      ["HDFC Bank", "https://www.hdfcbank.com/"],
      ["ICICI Bank", "https://www.icicibank.com/"],
      ["Axis Bank", "https://www.axisbank.com/"],
      ["Kotak Mahindra Bank", "https://www.kotak.com/"],
      ["Yes Bank", "https://www.yesbank.in/"],
      ["IDFC FIRST Bank", "https://www.idfcfirstbank.com/"],
      ["Federal Bank", "https://www.federalbank.co.in/"],
      ["IndusInd Bank", "https://www.indusind.com/"],
      ["RBL Bank", "https://www.rblbank.com/"],
      ["Bandhan Bank", "https://bandhanbank.com/"],
      ["CSB Bank", "https://www.csb.co.in/"],
      ["DCB Bank", "https://www.dcbbank.com/"],
      ["Karur Vysya Bank", "https://www.kvb.co.in/"],
      ["South Indian Bank", "https://www.southindianbank.com/"],
      ["City Union Bank", "https://www.cityunionbank.com/"],
      ["Tamilnad Mercantile Bank", "https://www.tmb.in/"],
      ["AU Small Finance Bank", "https://www.aubank.in/"],
      ["Equitas Small Finance Bank", "https://www.equitasbank.com/"],
      ["Ujjivan Small Finance Bank", "https://www.ujjivansfb.in/"],
      ["Jana Small Finance Bank", "https://www.janabank.com/"],
      ["ESAF Small Finance Bank", "https://www.esafbank.com/"],
      ["Suryoday Small Finance Bank", "https://www.suryodaybank.com/"],
      ["Utkarsh Small Finance Bank", "https://www.utkarsh.bank/"],
      ["SBM Bank India", "https://www.sbmbank.co.in/"],
      ["Fino Payments Bank", "https://www.finobank.com/"],
      ["Airtel Payments Bank", "https://www.airtel.in/bank/"],
      ["Niyo", "https://www.goniyo.com/"],
      ["Jupiter Money", "https://jupiter.money/"],
      ["Fi Money", "https://fi.money/"],
      ["Open Money", "https://open.money/"],
    ]),

    "Revenue and Tax": makeLinks([
      ["ClearTax", "https://cleartax.in/"],
      ["TaxBuddy", "https://www.taxbuddy.com/"],
      ["Quicko", "https://quicko.com/"],
      ["Tax2win", "https://tax2win.in/"],
      ["Vakilsearch", "https://vakilsearch.com/"],
      ["IndiaFilings", "https://www.indiafilings.com/"],
      ["LegalWiz", "https://www.legalwiz.in/"],
      ["MyOnlineCA", "https://www.myonlineca.in/"],
      ["Startupwala", "https://www.startupwala.com/"],
      ["RegisterKaro", "https://www.registerkaro.in/"],
      ["Kanakkupillai", "https://www.kanakkupillai.com/"],
      ["Enterslice", "https://enterslice.com/"],
      ["FinTax Corporate", "https://www.fintaxcorporate.com/"],
      ["EZTax", "https://eztax.in/"],
      ["TaxSpanner", "https://www.taxspanner.com/"],
      ["H&R Block India", "https://www.hrblock.in/"],
      ["Zoho Books", "https://www.zoho.com/in/books/"],
      ["Tally Solutions", "https://tallysolutions.com/"],
      ["Vyapar", "https://vyaparapp.in/"],
      ["Marg ERP", "https://margcompusoft.com/"],
      ["Busy Accounting", "https://busy.in/"],
      ["Khatabook", "https://khatabook.com/"],
      ["OkCredit", "https://okcredit.in/"],
      ["RazorpayX", "https://razorpay.com/x/"],
      ["Cashfree Payments", "https://www.cashfree.com/"],
      ["Zoho Payroll", "https://www.zoho.com/in/payroll/"],
      ["GreytHR", "https://www.greythr.com/"],
      ["Keka", "https://www.keka.com/"],
      ["Saral TaxOffice", "https://saral.pro/"],
      ["HostBooks", "https://www.hostbooks.com/"],
    ]),

    Education: makeLinks([
      ["BYJU'S", "https://byjus.com/"],
      ["Unacademy", "https://unacademy.com/"],
      ["Vedantu", "https://www.vedantu.com/"],
      ["Physics Wallah", "https://www.pw.live/"],
      ["Toppr", "https://www.toppr.com/"],
      ["upGrad", "https://www.upgrad.com/"],
      ["Simplilearn", "https://www.simplilearn.com/"],
      ["Great Learning", "https://www.mygreatlearning.com/"],
      ["Coursera", "https://www.coursera.org/"],
      ["Udemy", "https://www.udemy.com/"],
      ["edX", "https://www.edx.org/"],
      ["Khan Academy", "https://www.khanacademy.org/"],
      ["Skillshare", "https://www.skillshare.com/"],
      ["Pluralsight", "https://www.pluralsight.com/"],
      ["Codecademy", "https://www.codecademy.com/"],
      ["DataCamp", "https://www.datacamp.com/"],
      ["Scaler", "https://www.scaler.com/"],
      ["Coding Ninjas", "https://www.codingninjas.com/"],
      ["GeeksforGeeks Courses", "https://www.geeksforgeeks.org/courses/"],
      ["Testbook", "https://testbook.com/"],
      ["Adda247", "https://www.adda247.com/"],
      ["Gradeup/BYJU'S Exam Prep", "https://byjusexamprep.com/"],
      ["Embibe", "https://www.embibe.com/"],
      ["Cuemath", "https://www.cuemath.com/"],
      ["WhiteHat Jr", "https://www.whitehatjr.com/"],
      ["Camp K12", "https://campk12.com/"],
      ["Meritnation", "https://www.meritnation.com/"],
      ["Brainly", "https://brainly.in/"],
      ["Chegg India", "https://www.cheggindia.com/"],
      ["Shiksha", "https://www.shiksha.com/"],
    ]),

    Jobs: makeLinks([
      ["Naukri", "https://www.naukri.com/"],
      ["LinkedIn Jobs", "https://www.linkedin.com/jobs/"],
      ["Indeed India", "https://in.indeed.com/"],
      ["Internshala", "https://internshala.com/"],
      ["Apna", "https://apna.co/"],
      ["Foundit", "https://www.foundit.in/"],
      ["Shine", "https://www.shine.com/"],
      ["TimesJobs", "https://www.timesjobs.com/"],
      ["Hirect", "https://www.hirect.in/"],
      ["Cutshort", "https://cutshort.io/"],
      ["Wellfound", "https://wellfound.com/"],
      ["Instahyre", "https://www.instahyre.com/"],
      ["Hirist", "https://www.hirist.com/"],
      ["IIMJobs", "https://www.iimjobs.com/"],
      ["Freshersworld", "https://www.freshersworld.com/"],
      ["PlacementIndia", "https://www.placementindia.com/"],
      ["Jooble", "https://in.jooble.org/"],
      ["Glassdoor India", "https://www.glassdoor.co.in/"],
      ["SimplyHired", "https://www.simplyhired.co.in/"],
      ["WorkIndia", "https://www.workindia.in/"],
      ["Quikr Jobs", "https://www.quikr.com/jobs"],
      ["OLX Jobs", "https://www.olx.in/jobs/"],
      ["FlexJobs", "https://www.flexjobs.com/"],
      ["Turing Jobs", "https://www.turing.com/jobs"],
      ["Upwork", "https://www.upwork.com/"],
      ["Freelancer", "https://www.freelancer.in/"],
      ["Fiverr", "https://www.fiverr.com/"],
      ["Truelancer", "https://www.truelancer.com/"],
      ["PeoplePerHour", "https://www.peopleperhour.com/"],
      ["Guru", "https://www.guru.com/"],
    ]),

    Insurance: makeLinks([
      ["Policybazaar", "https://www.policybazaar.com/"],
      ["ACKO", "https://www.acko.com/"],
      ["Star Health", "https://www.starhealth.in/"],
      ["HDFC ERGO", "https://www.hdfcergo.com/"],
      ["ICICI Lombard", "https://www.icicilombard.com/"],
      ["Bajaj Allianz", "https://www.bajajallianz.com/"],
      ["Tata AIG", "https://www.tataaig.com/"],
      ["Care Health Insurance", "https://www.careinsurance.com/"],
      ["Niva Bupa", "https://www.nivabupa.com/"],
      ["Aditya Birla Health Insurance", "https://www.adityabirlacapital.com/healthinsurance/"],
      ["SBI General Insurance", "https://www.sbigeneral.in/"],
      ["Reliance General Insurance", "https://www.reliancegeneral.co.in/"],
      ["Digit Insurance", "https://www.godigit.com/"],
      ["Kotak General Insurance", "https://www.kotakgeneral.com/"],
      ["Liberty General Insurance", "https://www.libertyinsurance.in/"],
      ["Zuno General Insurance", "https://www.hizuno.com/"],
      ["Cholamandalam MS", "https://www.cholainsurance.com/"],
      ["Future Generali India Insurance", "https://general.futuregenerali.in/"],
      ["Royal Sundaram", "https://www.royalsundaram.in/"],
      ["Magma HDI", "https://www.magmahdi.com/"],
      ["ManipalCigna", "https://www.manipalcigna.com/"],
      ["HDFC Life", "https://www.hdfclife.com/"],
      ["ICICI Prudential Life", "https://www.iciciprulife.com/"],
      ["Max Life Insurance", "https://www.maxlifeinsurance.com/"],
      ["Tata AIA Life", "https://www.tataaia.com/"],
      ["Bajaj Allianz Life", "https://www.bajajallianzlife.com/"],
      ["SBI Life", "https://www.sbilife.co.in/"],
      ["Kotak Life", "https://www.kotaklife.com/"],
      ["PNB MetLife", "https://www.pnbmetlife.com/"],
      ["Canara HSBC Life", "https://www.canarahsbclife.com/"],
    ]),

    Housing: makeLinks([
      ["MagicBricks", "https://www.magicbricks.com/"],
      ["99acres", "https://www.99acres.com/"],
      ["Housing.com", "https://housing.com/"],
      ["NoBroker", "https://www.nobroker.in/"],
      ["NestAway", "https://www.nestaway.com/"],
      ["Square Yards", "https://www.squareyards.com/"],
      ["CommonFloor", "https://www.commonfloor.com/"],
      ["Makaan", "https://www.makaan.com/"],
      ["PropTiger", "https://www.proptiger.com/"],
      ["IndiaProperty", "https://www.indiaproperty.com/"],
      ["Sulekha Properties", "https://www.sulekha.com/properties/"],
      ["OLX Real Estate", "https://www.olx.in/real-estate/"],
      ["Quikr Homes", "https://www.quikr.com/homes"],
      ["RoofandFloor", "https://roofandfloor.thehindu.com/"],
      ["Nestoria India", "https://www.nestoria.in/"],
      ["Realtor.com", "https://www.realtor.com/"],
      ["Zillow", "https://www.zillow.com/"],
      ["Trulia", "https://www.trulia.com/"],
      ["Redfin", "https://www.redfin.com/"],
      ["Airbnb", "https://www.airbnb.co.in/"],
      ["OYO Rooms", "https://www.oyorooms.com/"],
      ["Zolo Stays", "https://zolostays.com/"],
      ["Stanza Living", "https://www.stanzaliving.com/"],
      ["Colive", "https://www.colive.com/"],
      ["YourOwnROOM", "https://www.yourownroom.com/"],
      ["Livspace", "https://www.livspace.com/"],
      ["HomeLane", "https://www.homelane.com/"],
      ["Pepperfry", "https://www.pepperfry.com/"],
      ["Urban Ladder", "https://www.urbanladder.com/"],
      ["IKEA India", "https://www.ikea.com/in/en/"],
    ]),

    Transport: makeLinks([
      ["Ola", "https://www.olacabs.com/"],
      ["Uber India", "https://www.uber.com/in/en/"],
      ["Rapido", "https://www.rapido.bike/"],
      ["Zoomcar", "https://www.zoomcar.com/"],
      ["DriveU", "https://www.driveu.in/"],
      ["BluSmart", "https://blu-smart.com/"],
      ["Bounce", "https://bounceshare.com/"],
      ["Vogo", "https://www.vogo.in/"],
      ["RedBus", "https://www.redbus.in/"],
      ["AbhiBus", "https://www.abhibus.com/"],
      ["IntrCity SmartBus", "https://www.intrcity.com/"],
      ["Savaari", "https://www.savaari.com/"],
      ["Meru Cabs", "https://www.meru.in/"],
      ["Carzonrent", "https://www.carzonrent.com/"],
      ["Revv", "https://www.revv.co.in/"],
      ["Myles", "https://www.mylescars.com/"],
      ["Easemytrip Cabs", "https://www.easemytrip.com/cabs/"],
      ["MakeMyTrip Cabs", "https://www.makemytrip.com/cabs/"],
      ["Goibibo Cabs", "https://www.goibibo.com/cars/"],
      ["Yulu", "https://www.yulu.bike/"],
      ["Quick Ride", "https://quickride.in/"],
      ["BlaBlaCar", "https://www.blablacar.in/"],
      ["BlackBuck", "https://www.blackbuck.com/"],
      ["Porter", "https://porter.in/"],
      ["Delhivery", "https://www.delhivery.com/"],
      ["Blue Dart", "https://www.bluedart.com/"],
      ["DTDC", "https://www.dtdc.in/"],
      ["Ecom Express", "https://ecomexpress.in/"],
      ["Shadowfax", "https://www.shadowfax.in/"],
      ["Shiprocket", "https://www.shiprocket.in/"],
    ]),

    "Food and Grocery": makeLinks([
      ["Swiggy", "https://www.swiggy.com/"],
      ["Zomato", "https://www.zomato.com/"],
      ["Blinkit", "https://blinkit.com/"],
      ["BigBasket", "https://www.bigbasket.com/"],
      ["Zepto", "https://www.zeptonow.com/"],
      ["JioMart", "https://www.jiomart.com/"],
      ["Nature's Basket", "https://www.naturesbasket.co.in/"],
      ["Licious", "https://www.licious.in/"],
      ["FreshToHome", "https://www.freshtohome.com/"],
      ["Country Delight", "https://www.countrydelight.in/"],
      ["MilkBasket", "https://www.milkbasket.com/"],
      ["Dunzo", "https://www.dunzo.com/"],
      ["Amazon Fresh", "https://www.amazon.in/fresh/"],
      ["Flipkart Grocery", "https://www.flipkart.com/grocery-supermart-store"],
      ["Spencer's", "https://www.spencers.in/"],
      ["More Retail", "https://www.moreretail.in/"],
      ["DMart Ready", "https://www.dmart.in/"],
      ["Reliance Fresh", "https://relianceretail.com/reliance-fresh.html"],
      ["StarQuik", "https://www.starquik.com/"],
      ["Grofers/Blinkit", "https://blinkit.com/"],
      ["TenderCuts", "https://www.tendercuts.in/"],
      ["Meatigo", "https://www.meatigo.com/"],
      ["Faasos", "https://www.faasos.com/"],
      ["Behrouz Biryani", "https://www.behrouzbiryani.com/"],
      ["EatSure", "https://www.eatsure.com/"],
      ["Domino's India", "https://www.dominos.co.in/"],
      ["McDonald's India", "https://mcdindia.com/"],
      ["KFC India", "https://online.kfc.co.in/"],
      ["Pizza Hut India", "https://www.pizzahut.co.in/"],
      ["Subway India", "https://www.subway.com/en-in"],
    ]),

    Shopping: makeLinks([
      ["Amazon India", "https://www.amazon.in/"],
      ["Flipkart", "https://www.flipkart.com/"],
      ["Myntra", "https://www.myntra.com/"],
      ["Ajio", "https://www.ajio.com/"],
      ["Meesho", "https://www.meesho.com/"],
      ["Tata CLiQ", "https://www.tatacliq.com/"],
      ["Nykaa", "https://www.nykaa.com/"],
      ["Croma", "https://www.croma.com/"],
      ["Reliance Digital", "https://www.reliancedigital.in/"],
      ["Vijay Sales", "https://www.vijaysales.com/"],
      ["Samsung India", "https://www.samsung.com/in/"],
      ["Apple India", "https://www.apple.com/in/"],
      ["OnePlus India", "https://www.oneplus.in/"],
      ["Mi India", "https://www.mi.com/in/"],
      ["Boat Lifestyle", "https://www.boat-lifestyle.com/"],
      ["Noise", "https://www.gonoise.com/"],
      ["Lenskart", "https://www.lenskart.com/"],
      ["Titan", "https://www.titan.co.in/"],
      ["Tanishq", "https://www.tanishq.co.in/"],
      ["CaratLane", "https://www.caratlane.com/"],
      ["FirstCry", "https://www.firstcry.com/"],
      ["Pepperfry", "https://www.pepperfry.com/"],
      ["Urban Ladder", "https://www.urbanladder.com/"],
      ["IKEA India", "https://www.ikea.com/in/en/"],
      ["Decathlon India", "https://www.decathlon.in/"],
      ["Adidas India", "https://www.adidas.co.in/"],
      ["Nike India", "https://www.nike.com/in/"],
      ["Puma India", "https://in.puma.com/"],
      ["H&M India", "https://www2.hm.com/en_in/index.html"],
      ["Zara India", "https://www.zara.com/in/"],
    ]),

    Telecom: makeLinks([
      ["Jio", "https://www.jio.com/"],
      ["Airtel", "https://www.airtel.in/"],
      ["Vi", "https://www.myvi.in/"],
      ["ACT Fibernet", "https://www.actcorp.in/"],
      ["Hathway", "https://www.hathway.com/"],
      ["Tata Play", "https://www.tataplay.com/"],
      ["Asianet Broadband", "https://asianetbroadband.in/"],
      ["Excitel", "https://www.excitel.com/"],
      ["You Broadband", "https://youbroadband.in/"],
      ["Spectra", "https://www.spectra.co/"],
      ["Tikona", "https://www.tikona.in/"],
      ["RailWire", "https://www.railwire.co.in/"],
      ["DEN Networks", "https://www.dennetworks.com/"],
      ["Dish TV", "https://www.dishtv.in/"],
      ["d2h", "https://www.d2h.com/"],
      ["Sun Direct", "https://www.sundirect.in/"],
      ["Airtel Xstream Fiber", "https://www.airtel.in/broadband/"],
      ["JioFiber", "https://www.jio.com/fiber"],
      ["Tata Play Fiber", "https://www.tataplayfiber.com/"],
      ["One Broadband", "https://www.onebroadband.in/"],
      ["Netplus Broadband", "https://www.netplus.co.in/"],
      ["I-ON Broadband", "https://www.i-on.in/"],
      ["GTPL Broadband", "https://www.gtpl.net/"],
      ["Siti Networks", "https://www.sitinetworks.com/"],
      ["Hughes India", "https://www.hughes.in/"],
      ["Vodafone Idea Business", "https://www.myvi.in/business"],
      ["Airtel Business", "https://www.airtel.in/business/"],
      ["JioBusiness", "https://www.jio.com/business/"],
      ["Tata Tele Business Services", "https://www.tatatelebusiness.com/"],
      ["Exotel", "https://exotel.com/"],
    ]),

    Legal: makeLinks([
      ["LawRato", "https://lawrato.com/"],
      ["Vakilsearch", "https://vakilsearch.com/"],
      ["LegalWiz", "https://www.legalwiz.in/"],
      ["IndiaFilings", "https://www.indiafilings.com/"],
      ["Lawyered", "https://www.lawyered.in/"],
      ["MyAdvo", "https://www.myadvo.in/"],
      ["LegalDesk", "https://legaldesk.com/"],
      ["Online Legal India", "https://www.onlinelegalindia.com/"],
      ["Lawctopus", "https://www.lawctopus.com/"],
      ["Bar & Bench", "https://www.barandbench.com/"],
      ["LiveLaw", "https://www.livelaw.in/"],
      ["SCC Online", "https://www.scconline.com/"],
      ["Manupatra", "https://www.manupatra.com/"],
      ["iPleaders", "https://blog.ipleaders.in/"],
      ["LegalKart", "https://www.legalkart.com/"],
      ["SoOLEGAL", "https://www.soolegal.com/"],
      ["LawSikho", "https://lawsikho.com/"],
      ["Kanoon", "https://www.kaanoon.com/"],
      ["Lawtendo", "https://www.lawtendo.com/"],
      ["LegalRaasta", "https://www.legalraasta.com/"],
      ["EzyLegal", "https://www.ezylegal.in/"],
      ["Legistify", "https://www.legistify.com/"],
      ["Vkeel", "https://www.vkeel.com/"],
      ["MeetUrPro", "https://www.meeturpro.com/"],
      ["Rocket Lawyer", "https://www.rocketlawyer.com/"],
      ["LegalZoom", "https://www.legalzoom.com/"],
      ["Clio", "https://www.clio.com/"],
      ["DocuSign", "https://www.docusign.com/"],
      ["Adobe Acrobat Sign", "https://www.adobe.com/sign.html"],
      ["Notion Legal Templates", "https://www.notion.so/templates/category/legal"],
    ]),

    Travel: makeLinks([
      ["MakeMyTrip", "https://www.makemytrip.com/"],
      ["Goibibo", "https://www.goibibo.com/"],
      ["Yatra", "https://www.yatra.com/"],
      ["Cleartrip", "https://www.cleartrip.com/"],
      ["EaseMyTrip", "https://www.easemytrip.com/"],
      ["Ixigo", "https://www.ixigo.com/"],
      ["RedBus", "https://www.redbus.in/"],
      ["Booking.com", "https://www.booking.com/"],
      ["Agoda", "https://www.agoda.com/"],
      ["Expedia", "https://www.expedia.co.in/"],
      ["Hotels.com", "https://in.hotels.com/"],
      ["Trivago", "https://www.trivago.in/"],
      ["Tripadvisor", "https://www.tripadvisor.in/"],
      ["Airbnb", "https://www.airbnb.co.in/"],
      ["OYO", "https://www.oyorooms.com/"],
      ["Treebo", "https://www.treebo.com/"],
      ["FabHotels", "https://www.fabhotels.com/"],
      ["Lemon Tree Hotels", "https://www.lemontreehotels.com/"],
      ["Taj Hotels", "https://www.tajhotels.com/"],
      ["ITC Hotels", "https://www.itchotels.com/"],
      ["Club Mahindra", "https://www.clubmahindra.com/"],
      ["Thomas Cook India", "https://www.thomascook.in/"],
      ["SOTC", "https://www.sotc.in/"],
      ["Cox & Kings", "https://www.coxandkings.com/"],
      ["Thrillophilia", "https://www.thrillophilia.com/"],
      ["Klook", "https://www.klook.com/en-IN/"],
      ["Skyscanner", "https://www.skyscanner.co.in/"],
      ["Kayak", "https://www.kayak.co.in/"],
      ["TravelTriangle", "https://traveltriangle.com/"],
      ["Holidify", "https://www.holidify.com/"],
    ]),

    Payments: makeLinks([
      ["PhonePe", "https://www.phonepe.com/"],
      ["Paytm", "https://paytm.com/"],
      ["Google Pay India", "https://pay.google.com/intl/en_in/about/"],
      ["Amazon Pay", "https://www.amazon.in/amazonpay/home"],
      ["Mobikwik", "https://www.mobikwik.com/"],
      ["Freecharge", "https://www.freecharge.in/"],
      ["Razorpay", "https://razorpay.com/"],
      ["Cashfree Payments", "https://www.cashfree.com/"],
      ["PayU", "https://payu.in/"],
      ["CCAvenue", "https://www.ccavenue.com/"],
      ["BillDesk", "https://www.billdesk.com/"],
      ["Instamojo", "https://www.instamojo.com/"],
      ["Pine Labs", "https://www.pinelabs.com/"],
      ["Mswipe", "https://www.mswipe.com/"],
      ["BharatPe", "https://bharatpe.com/"],
      ["PayPal India", "https://www.paypal.com/in/home"],
      ["Stripe India", "https://stripe.com/in"],
      ["Wise", "https://wise.com/in/"],
      ["Western Union", "https://www.westernunion.com/in/en/home.html"],
      ["Remitly", "https://www.remitly.com/"],
      ["Airwallex", "https://www.airwallex.com/"],
      ["Payoneer", "https://www.payoneer.com/"],
      ["Worldline India", "https://in.worldline.com/"],
      ["Ingenico", "https://ingenico.com/"],
      ["Niyo Global", "https://www.goniyo.com/"],
      ["Cred", "https://cred.club/"],
      ["Slice", "https://www.sliceit.com/"],
      ["LazyPay", "https://www.lazypay.in/"],
      ["Simpl", "https://getsimpl.com/"],
      ["Zeta", "https://www.zeta.tech/"],
    ]),

    "Technology Services": makeLinks([
      ["Urban Company", "https://www.urbancompany.com/"],
      ["Justdial", "https://www.justdial.com/"],
      ["Sulekha", "https://www.sulekha.com/"],
      ["IndiaMART", "https://www.indiamart.com/"],
      ["Udaan", "https://udaan.com/"],
      ["Zoho", "https://www.zoho.com/"],
      ["Freshworks", "https://www.freshworks.com/"],
      ["Tally Solutions", "https://tallysolutions.com/"],
      ["Microsoft India", "https://www.microsoft.com/en-in/"],
      ["Google India", "https://www.google.co.in/"],
      ["Amazon Web Services", "https://aws.amazon.com/"],
      ["IBM India", "https://www.ibm.com/in-en"],
      ["Oracle India", "https://www.oracle.com/in/"],
      ["Salesforce India", "https://www.salesforce.com/in/"],
      ["Adobe India", "https://www.adobe.com/in/"],
      ["Canva", "https://www.canva.com/"],
      ["Figma", "https://www.figma.com/"],
      ["Notion", "https://www.notion.so/"],
      ["Slack", "https://slack.com/intl/en-in/"],
      ["Dropbox", "https://www.dropbox.com/"],
      ["GitHub", "https://github.com/"],
      ["GitLab", "https://about.gitlab.com/"],
      ["Bitbucket", "https://bitbucket.org/"],
      ["Vercel", "https://vercel.com/"],
      ["Netlify", "https://www.netlify.com/"],
      ["DigitalOcean", "https://www.digitalocean.com/"],
      ["Hostinger", "https://www.hostinger.in/"],
      ["GoDaddy India", "https://www.godaddy.com/en-in"],
      ["Namecheap", "https://www.namecheap.com/"],
      ["Cloudflare", "https://www.cloudflare.com/"],
    ]),

    "CSR Schemes": makeLinks([
      ["National CSR eXchange Portal", "https://www.csrxchange.gov.in/"],
      ["India Investment Grid CSR", "https://indiainvestmentgrid.gov.in/csr"],
      ["Vidyanjali CSR", "https://vidyanjali.education.gov.in/csr/"],
      ["Tata Trusts", "https://www.tatatrusts.org/"],
      ["Reliance Foundation", "https://www.reliancefoundation.org/"],
      ["Infosys Foundation", "https://www.infosys.org/infosys-foundation/"],
      ["Wipro Foundation", "https://www.wiprofoundation.org/"],
      ["HCL Foundation", "https://www.hclfoundation.org/"],
      ["Azim Premji Foundation", "https://azimpremjifoundation.org/"],
      ["Bharti Foundation", "https://bhartifoundation.org/"],
      ["Aditya Birla Centre for Community Initiatives", "https://www.adityabirla.com/community"],
      ["ICICI Foundation", "https://www.icicifoundation.org/"],
      ["Axis Bank Foundation", "https://www.axisbankfoundation.org/"],
      ["Kotak Education Foundation", "https://www.kotakeducation.org/"],
      ["Mahindra Foundation", "https://www.mahindra.com/rise-for-good"],
      ["Larsen & Toubro CSR", "https://www.larsentoubro.com/corporate/sustainability/csr/"],
      ["HDFC Bank Parivartan", "https://www.hdfcbank.com/personal/about-us/csr"],
      ["SBI Foundation", "https://www.sbifoundation.in/"],
      ["Tech Mahindra Foundation", "https://techmahindrafoundation.org/"],
      ["Capgemini India CSR", "https://www.capgemini.com/in-en/about-us/corporate-social-responsibility/"],
      ["Cognizant Foundation", "https://www.cognizantfoundation.org/"],
      ["Google.org", "https://www.google.org/"],
      ["Microsoft Philanthropies", "https://www.microsoft.com/en-us/philanthropies"],
      ["Cisco CSR", "https://www.cisco.com/c/en/us/about/csr.html"],
      ["Samsung CSR India", "https://www.samsung.com/in/about-us/csr/"],
      ["Maruti Suzuki CSR", "https://www.marutisuzuki.com/corporate/social-initiatives"],
      ["Toyota Kirloskar CSR", "https://www.toyotabharat.com/toyota-in-india/social-contribution/"],
      ["Bosch India CSR", "https://www.bosch.in/our-company/bosch-in-india/corporate-social-responsibility/"],
      ["Godrej Good & Green", "https://www.godrejindustries.com/good-and-green"],
      ["CII Foundation", "https://www.ciifoundation.in/"],
    ]),

    
  };

  const categories = Object.keys(privateSectorData);

  const openWebsite = (url) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "28px",
        background:
          "linear-gradient(135deg, #020617 0%, #0f172a 40%, #172554 100%)",
        color: "#ffffff",
      }}
    >
      <div
        style={{
          borderRadius: "28px",
          padding: "30px",
          background:
            "linear-gradient(135deg, rgba(59,130,246,0.35), rgba(168,85,247,0.25))",
          border: "1px solid rgba(255,255,255,0.18)",
          boxShadow: "0 25px 70px rgba(0,0,0,0.45)",
          marginBottom: "24px",
        }}
      >
        <h1 style={{ fontSize: "38px", marginBottom: "10px" }}>
          🏢 Private Sector & Citizen Service Hub
        </h1>

        <p style={{ fontSize: "17px", color: "#dbeafe", lineHeight: "1.7" }}>
          One Aidoryx tab with private services, CSR schemes, central government
          schemes, and urban citizen services. Each category contains 30 HTTPS
          links.
        </p>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "26px",
        }}
      >
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            style={{
              padding: "13px 18px",
              borderRadius: "999px",
              border:
                selectedCategory === category
                  ? "2px solid #ffffff"
                  : "1px solid rgba(255,255,255,0.18)",
              background:
                selectedCategory === category
                  ? "linear-gradient(135deg, #38bdf8, #6366f1)"
                  : "rgba(255,255,255,0.08)",
              color: "#ffffff",
              fontWeight: "800",
              cursor: "pointer",
              boxShadow:
                selectedCategory === category
                  ? "0 12px 30px rgba(56,189,248,0.45)"
                  : "none",
            }}
          >
            {category}
          </button>
        ))}
      </div>

      <div
        style={{
          marginBottom: "22px",
          padding: "16px 20px",
          borderRadius: "20px",
          background: "rgba(255,255,255,0.1)",
          border: "1px solid rgba(255,255,255,0.16)",
        }}
      >
        <h2 style={{ margin: 0, fontSize: "26px" }}>{selectedCategory}</h2>
        <p style={{ margin: "8px 0 0", color: "#bfdbfe" }}>
          Total links: {privateSectorData[selectedCategory].length}
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "22px",
        }}
      >
        {privateSectorData[selectedCategory].map((item, index) => (
          <div
            key={`${item.name}-${index}`}
            style={{
              borderRadius: "24px",
              padding: "22px",
              background:
                "linear-gradient(145deg, rgba(255,255,255,0.16), rgba(255,255,255,0.06))",
              border: "1px solid rgba(255,255,255,0.18)",
              boxShadow: "0 18px 45px rgba(0,0,0,0.35)",
              backdropFilter: "blur(12px)",
            }}
          >
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background:
                  "linear-gradient(135deg, #22c55e, #06b6d4, #6366f1)",
                fontSize: "24px",
                marginBottom: "14px",
              }}
            >
              🔗
            </div>

            <h3
              style={{
                fontSize: "22px",
                marginBottom: "10px",
                color: "#ffffff",
              }}
            >
              {item.name}
            </h3>

            <p
              style={{
                fontSize: "15px",
                color: "#dbeafe",
                lineHeight: "1.6",
                minHeight: "48px",
              }}
            >
              {item.description}
            </p>

            <p
              style={{
                fontSize: "13px",
                color: "#93c5fd",
                wordBreak: "break-all",
                marginTop: "12px",
              }}
            >
              {item.url}
            </p>

            <button
              type="button"
              onClick={() => openWebsite(item.url)}
              style={{
                marginTop: "16px",
                width: "100%",
                padding: "13px",
                borderRadius: "16px",
                border: "none",
                background:
                  "linear-gradient(135deg, #f97316, #ec4899, #8b5cf6)",
                color: "#ffffff",
                fontWeight: "900",
                cursor: "pointer",
                boxShadow: "0 12px 30px rgba(236,72,153,0.35)",
              }}
            >
              Open HTTPS Website
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function VehiclesTraffic() {
  const [selectedSector, setSelectedSector] = useState("Official Vehicle Services");
  const [searchText, setSearchText] = useState("");

  const makeLinks = (items) =>
    items.map(([name, url, guidelines]) => ({
      name,
      url,
      guidelines,
    }));

  const officialCommonLinks = makeLinks([
    ["Parivahan Sewa", "https://parivahan.gov.in/", "Use this main official MoRTH portal for transport, licence, registration, vehicle, permit, and citizen services."],
    ["VAHAN Vehicle Services", "https://vahan.parivahan.gov.in/vahanservice/", "Use VAHAN for RC, vehicle transfer, hypothecation, fitness, permit, and registration-related services."],
    ["Know Your Vehicle Details", "https://vahan.parivahan.gov.in/nrservices/", "Use this official service only for legally available vehicle information. Do not misuse owner data."],
    ["Sarathi Parivahan", "https://sarathi.parivahan.gov.in/", "Use Sarathi for learner licence, driving licence, renewal, duplicate licence, and test-related services."],
    ["eChallan Portal", "https://echallan.parivahan.gov.in/", "Use only the official eChallan website to check or pay traffic challans safely."],
    ["Check Challan Status", "https://echallan.parivahan.gov.in/index/check-challan-status", "Check challan status using vehicle number, challan number, or driving licence number."],
    ["PUCC Portal", "https://puc.parivahan.gov.in/puc/", "Use this official portal for Pollution Under Control Certificate related services."],
    ["PUC Certificate Service", "https://puc.parivahan.gov.in/puc/views/PucCertificate.xhtml", "Use this page for PUC certificate-related checks and services."],
    ["PUC Centre List", "https://puc.parivahan.gov.in/puc/views/PUCCenterList.xhtml", "Find authorized PUC centres through the official pollution certificate portal."],
    ["MoRTH Official Website", "https://morth.gov.in/", "Use the official ministry portal for transport acts, rules, policies, notifications, and road safety updates."],
    ["MoRTH Road Safety", "https://morth.gov.in/road-safety", "Use this official road safety page for awareness, rules, campaigns, and safety resources."],
    ["MoRTH Road Safety Portal", "https://morth-roadsafety.nic.in/", "Use this road safety portal for safety programmes, data, education, and awareness information."],
    ["NHAI", "https://nhai.gov.in/", "Use the official National Highways Authority of India portal for highway and road infrastructure information."],
    ["IHMCL FASTag User", "https://ihmcl.co.in/fastag-user/", "Use this FASTag user portal for official FASTag status and user guidance."],
    ["IHMCL NETC", "https://ihmcl.co.in/netc/", "Use this portal for NETC/FASTag toll collection information and official updates."],
    ["NPCI NETC FASTag", "https://www.npci.org.in/what-we-do/netc-fastag/product-overview", "Use this official NPCI page to understand FASTag and electronic toll collection."],
    ["NETC FASTag", "https://www.netc.org.in/", "Use this NETC page for FASTag ecosystem information and toll payment guidance."],
    ["DigiLocker", "https://www.digilocker.gov.in/", "Use DigiLocker to store digital driving licence, RC, insurance, and other official documents."],
    ["mParivahan", "https://parivahan.gov.in/parivahan/en/content/mparivahan", "Use mParivahan for digital vehicle documents and mobile transport services."],
    ["India.gov.in Transport Services", "https://services.india.gov.in/service/ministry_services?cmd_id=2048&ln=en", "Use this government service gateway to access transport-related online services."],
    ["Virtual Court", "https://vcourts.gov.in/", "Use Virtual Court for supported traffic challan and court-related online payments."],
    ["IRDAI", "https://irdai.gov.in/", "Use the official insurance regulator website for insurance rules, consumer information, and safety guidance."],
    ["PM E-DRIVE", "https://pmedrive.heavyindustries.gov.in/", "Use this portal for electric vehicle support, scheme guidelines, notifications, and dashboard information."],
    ["PM E-DRIVE EV Charging Dashboard", "https://evcsmhi.bhel.in/", "Use this dashboard for EV charging infrastructure planning and monitoring information."],
    ["Bureau of Indian Standards", "https://www.bis.gov.in/", "Use BIS for standards related to products, quality, and safety references."],
    ["National Consumer Helpline", "https://consumerhelpline.gov.in/", "Use this portal for consumer complaints related to services, products, insurance, or transport purchases."],
    ["Cyber Crime Portal", "https://cybercrime.gov.in/", "Use this portal to report fake challan links, payment fraud, and online vehicle-service scams."],
    ["MyGov Road Safety", "https://www.mygov.in/campaigns/national-road-safety/", "Use this campaign page for road safety awareness and public participation."],
    ["NHAI One App Info", "https://nhai.gov.in/", "Use NHAI official portal to access highway-related information and digital initiatives."],
    ["India Portal", "https://www.india.gov.in/", "Use this national portal to verify official government services and scheme information."],
  ]);

  const sectorBaseData = {
    "Official Vehicle Services": makeLinks([
      ["Parivahan Online Services", "https://parivahan.gov.in/", "Start here for all official vehicle, transport, licence, permit, and registration services."],
      ["VAHAN Citizen Services", "https://vahan.parivahan.gov.in/vahanservice/", "Select your state and use the correct VAHAN service for your vehicle."],
      ["VAHAN NR Services", "https://vahan.parivahan.gov.in/nrservices/", "Use for basic vehicle information and legally available RC details."],
      ["Parivahan Licence & Registration", "https://parivahan.gov.in/en/content/license-registration-details-page", "Use this official page to access registration and licence related services."],
      ["Parivahan FAQ", "https://parivahan.gov.in/en/content/faq", "Read official FAQs before applying for transport services."],
    ]),

    "Driving Licence Services": makeLinks([
      ["Sarathi Services", "https://sarathi.parivahan.gov.in/", "Apply for learner licence, driving licence, renewal, duplicate licence, and licence-related services."],
      ["Driving Licence Portal", "https://parivahan.gov.in/", "Use Parivahan to access the correct Sarathi licence services for your state."],
      ["DigiLocker DL", "https://www.digilocker.gov.in/", "Store and access your digital driving licence safely."],
      ["mParivahan DL", "https://parivahan.gov.in/parivahan/en/content/mparivahan", "Use mParivahan for digital DL access and vehicle document support."],
      ["India Transport Services", "https://services.india.gov.in/service/ministry_services?cmd_id=2048&ln=en", "Use the government gateway to locate licence-related services."],
    ]),

    "Vehicle Registration & RC": makeLinks([
      ["VAHAN RC Services", "https://vahan.parivahan.gov.in/vahanservice/", "Use VAHAN for RC transfer, duplicate RC, address change, hypothecation, and registration services."],
      ["Know Vehicle Details", "https://vahan.parivahan.gov.in/nrservices/", "Check legally available vehicle registration information."],
      ["BH Series Registration Info", "https://parivahan.gov.in/", "Use Parivahan for Bharat Series registration-related service access."],
      ["DigiLocker RC", "https://www.digilocker.gov.in/", "Store digital registration certificate and vehicle documents."],
      ["mParivahan RC", "https://parivahan.gov.in/parivahan/en/content/mparivahan", "Use mParivahan to access digital RC and transport document services."],
    ]),

    "Traffic Fine & Challan": makeLinks([
      ["eChallan Home", "https://echallan.parivahan.gov.in/", "Use the official portal only for challan checking and payment."],
      ["Check Challan Status", "https://echallan.parivahan.gov.in/index/check-challan-status", "Check challan status safely using official website."],
      ["Virtual Court", "https://vcourts.gov.in/", "Use Virtual Court for eligible challan and court-related online payments."],
      ["Cyber Crime Report", "https://cybercrime.gov.in/", "Report fake challan SMS, fake payment links, and cyber fraud."],
      ["Consumer Helpline", "https://consumerhelpline.gov.in/", "Raise service complaints related to payment or online service issues."],
    ]),

    "Traffic Rules & Regulations": makeLinks([
      ["MoRTH Rules", "https://morth.gov.in/", "Use the official ministry site for Motor Vehicle rules, policies, and notifications."],
      ["MoRTH Road Safety", "https://morth.gov.in/road-safety", "Read official road safety guidance and awareness material."],
      ["Road Safety Portal", "https://morth-roadsafety.nic.in/", "Use this portal for structured road safety information."],
      ["Parivahan Services", "https://parivahan.gov.in/", "Use Parivahan to access official transport service information."],
      ["India Portal Transport", "https://services.india.gov.in/service/ministry_services?cmd_id=2048&ln=en", "Use this government gateway for official transport services."],
    ]),

    "Pollution PUC Services": makeLinks([
      ["PUCC Portal", "https://puc.parivahan.gov.in/puc/", "Use the official PUCC portal for pollution certificate services."],
      ["PUC Certificate", "https://puc.parivahan.gov.in/puc/views/PucCertificate.xhtml", "Use this page for PUC certificate related service."],
      ["PUC Centre List", "https://puc.parivahan.gov.in/puc/views/PUCCenterList.xhtml", "Find authorized pollution testing centres."],
      ["MoRTH Emission Updates", "https://morth.gov.in/", "Check official transport updates related to emission rules."],
      ["VAHAN Services", "https://vahan.parivahan.gov.in/vahanservice/", "Use VAHAN with PUC and vehicle record services where applicable."],
    ]),

    "Vehicle Fitness & Scrapping": makeLinks([
      ["VAHAN Fitness Services", "https://vahan.parivahan.gov.in/vahanservice/", "Use VAHAN for vehicle fitness applications and status checks."],
      ["Vehicle Scrapping Portal", "https://vscrap.parivahan.gov.in/", "Use the official voluntary vehicle scrapping portal."],
      ["MoRTH Vehicle Rules", "https://morth.gov.in/", "Use MoRTH for vehicle fitness, scrapping, and transport rules."],
      ["India Transport Services", "https://services.india.gov.in/service/ministry_services?cmd_id=2048&ln=en", "Use the government service gateway for transport services."],
      ["BIS Standards", "https://www.bis.gov.in/", "Use BIS for safety and standards references."],
    ]),

    "FASTag & Toll Services": makeLinks([
      ["NPCI FASTag", "https://www.npci.org.in/what-we-do/netc-fastag/product-overview", "Read official FASTag/NETC product information."],
      ["IHMCL FASTag User", "https://ihmcl.co.in/fastag-user/", "Check FASTag user information and official support."],
      ["IHMCL NETC", "https://ihmcl.co.in/netc/", "Read NETC/FASTag electronic toll collection information."],
      ["NETC FASTag", "https://www.netc.org.in/", "Use NETC for FASTag ecosystem information."],
      ["NHAI", "https://nhai.gov.in/", "Use NHAI portal for national highway and toll-related information."],
      ["SBI FASTag", "https://fastag.onlinesbi.sbi.com/", "Use SBI FASTag portal for SBI FASTag services."],
      ["ICICI FASTag", "https://www.icicibank.com/personal-banking/cards/prepaid/fastag", "Use ICICI Bank FASTag services."],
      ["HDFC FASTag", "https://www.hdfcbank.com/personal/pay/cards/prepaid-cards/fastag", "Use HDFC Bank FASTag services."],
    ]),

    "Vehicle Insurance": makeLinks([
      ["IRDAI", "https://irdai.gov.in/", "Check official insurance rules and consumer guidance."],
      ["Policybazaar Motor Insurance", "https://www.policybazaar.com/motor-insurance/", "Compare vehicle insurance policies carefully before buying."],
      ["ACKO Motor Insurance", "https://www.acko.com/car-insurance/", "Buy or renew car insurance after checking coverage terms."],
      ["HDFC ERGO Motor Insurance", "https://www.hdfcergo.com/motor-insurance", "Review car, bike, and commercial vehicle insurance options."],
      ["ICICI Lombard Motor Insurance", "https://www.icicilombard.com/motor-insurance", "Check motor insurance plans and renewal information."],
      ["SBI General Motor Insurance", "https://www.sbigeneral.in/motor-insurance", "Review motor insurance products and coverage details."],
    ]),

    "Road Safety Awareness": makeLinks([
      ["MoRTH Road Safety", "https://morth.gov.in/road-safety", "Use official road safety information from MoRTH."],
      ["Road Safety Portal", "https://morth-roadsafety.nic.in/", "Use this for education, safety data, and awareness."],
      ["MyGov Road Safety", "https://www.mygov.in/campaigns/national-road-safety/", "Use this for road safety campaign material."],
      ["SaveLIFE Foundation", "https://savelifefoundation.org/", "Use this for road safety advocacy and emergency-care awareness."],
      ["India Portal", "https://www.india.gov.in/", "Verify public service information through the national portal."],
    ]),

    "Emergency & Highway Help": makeLinks([
      ["112 India", "https://112.gov.in/", "Use 112 India for emergency response information and assistance awareness."],
      ["NHAI", "https://nhai.gov.in/", "Use official NHAI portal for highway assistance information."],
      ["MoRTH", "https://morth.gov.in/", "Use the ministry portal for transport and road safety information."],
      ["Cyber Crime Portal", "https://cybercrime.gov.in/", "Report fraud linked to fake challan or vehicle-service messages."],
      ["Consumer Helpline", "https://consumerhelpline.gov.in/", "Report service issues related to transport purchases or service providers."],
    ]),

    "Highways & NHAI": makeLinks([
      ["NHAI Official", "https://nhai.gov.in/", "Use for national highway projects, services, and public information."],
      ["MoRTH Highways", "https://morth.gov.in/", "Use for official highway policy and transport information."],
      ["IHMCL", "https://ihmcl.co.in/", "Use IHMCL for highway tolling, FASTag, and digital toll information."],
      ["IHMCL FASTag", "https://ihmcl.co.in/fastag-user/", "Use for FASTag-related highway information."],
      ["NETC", "https://ihmcl.co.in/netc/", "Use for electronic toll collection and highway toll guidance."],
    ]),

    "Maps & Navigation": makeLinks([
      ["Google Maps", "https://www.google.com/maps", "Use for navigation, live traffic, route planning, and location search."],
      ["OpenStreetMap", "https://www.openstreetmap.org/", "Use for open map data, civic mapping, and routing reference."],
      ["Mapbox", "https://www.mapbox.com/", "Use for maps, routing, location services, and developer mapping."],
      ["HERE WeGo", "https://wego.here.com/", "Use for navigation and route planning."],
      ["TomTom", "https://www.tomtom.com/", "Use for traffic, maps, navigation, and mobility services."],
    ]),

    "Public Transport": makeLinks([
      ["IRCTC", "https://www.irctc.co.in/", "Use the official railway ticket booking portal."],
      ["redBus", "https://www.redbus.in/", "Use for bus routes and ticket booking."],
      ["AbhiBus", "https://www.abhibus.com/", "Use for online bus ticket booking."],
      ["IntrCity SmartBus", "https://www.intrcity.com/", "Use for intercity bus travel services."],
      ["MakeMyTrip Bus", "https://www.makemytrip.com/bus-tickets/", "Use for bus and travel booking comparison."],
    ]),

    "Cab & Ride Services": makeLinks([
      ["Ola", "https://www.olacabs.com/", "Use for cab, auto, and mobility booking."],
      ["Uber India", "https://www.uber.com/in/en/", "Use for cab and mobility booking."],
      ["Rapido", "https://www.rapido.bike/", "Use for bike taxi, auto, and cab services."],
      ["BluSmart", "https://blu-smart.com/", "Use for electric cab mobility services."],
      ["Quick Ride", "https://quickride.in/", "Use for carpool and ride-sharing services where available."],
    ]),

    "Vehicle Rental": makeLinks([
      ["Zoomcar", "https://www.zoomcar.com/", "Use for self-drive car rentals after checking documents, deposit, and rules."],
      ["Revv", "https://www.revv.co.in/", "Use for self-drive car rental and subscription services."],
      ["DriveU", "https://www.driveu.in/", "Use for driver-on-demand and car service support."],
      ["Savaari", "https://www.savaari.com/", "Use for outstation taxi and car rental services."],
      ["Myles", "https://www.mylescars.com/", "Use for self-drive car rental service details."],
    ]),

    "Used Vehicles": makeLinks([
      ["Cars24", "https://www.cars24.com/", "Use for buying and selling used cars after checking RC, insurance, and service history."],
      ["Spinny", "https://www.spinny.com/", "Use for used car buying and selling."],
      ["CarDekho", "https://www.cardekho.com/", "Use for car research, prices, reviews, and used car listings."],
      ["BikeDekho", "https://www.bikedekho.com/", "Use for bike research, prices, reviews, and used two-wheeler listings."],
      ["CarWale", "https://www.carwale.com/", "Use for vehicle prices, reviews, research, and listings."],
    ]),

    "Vehicle Service & Repair": makeLinks([
      ["GoMechanic", "https://gomechanic.in/", "Use for car service, repair, maintenance, and inspection."],
      ["Pitstop", "https://www.getpitstop.com/", "Use for car service and doorstep repair support."],
      ["Boodmo", "https://boodmo.com/", "Use for auto spare parts information and purchase."],
      ["CarWale", "https://www.carwale.com/", "Use for car service discovery and vehicle information."],
      ["ReadyAssist", "https://www.readyassist.in/", "Use for vehicle support and roadside assistance services."],
    ]),

    "EV Charging & Electric Vehicles": makeLinks([
      ["PM E-DRIVE", "https://pmedrive.heavyindustries.gov.in/", "Use for EV scheme guidelines, support, notifications, and dashboard."],
      ["EV Charging Dashboard", "https://evcsmhi.bhel.in/", "Use for EV charging infrastructure monitoring and planning."],
      ["Tata Power EZ Charge", "https://www.tatapower.com/ezhome/ezcharge.aspx", "Use for EV charging network information."],
      ["Ather Grid", "https://www.atherenergy.com/charging", "Use for electric two-wheeler charging network information."],
      ["ChargeZone", "https://www.chargezone.com/", "Use for EV charging station discovery and charging services."],
      ["Statiq", "https://www.statiq.in/", "Use for EV charging station discovery and charging."],
      ["PlugShare", "https://www.plugshare.com/", "Use for EV charging station map and community charging data."],
    ]),

    "Vehicle Manufacturers": makeLinks([
      ["Maruti Suzuki", "https://www.marutisuzuki.com/", "Use the official website for vehicle models, service, dealer, and support information."],
      ["Hyundai India", "https://www.hyundai.com/in/en", "Use the official Hyundai India website."],
      ["Tata Motors", "https://www.tatamotors.com/", "Use the official Tata Motors website."],
      ["Mahindra Auto", "https://auto.mahindra.com/", "Use the official Mahindra Auto website."],
      ["Toyota Bharat", "https://www.toyotabharat.com/", "Use the official Toyota India website."],
      ["Honda Cars India", "https://www.hondacarindia.com/", "Use the official Honda Cars India website."],
    ]),

    "Two Wheeler Services": makeLinks([
      ["Hero MotoCorp", "https://www.heromotocorp.com/", "Use official Hero MotoCorp website for bikes, service, and dealer information."],
      ["Honda 2 Wheelers India", "https://www.honda2wheelersindia.com/", "Use official Honda two-wheeler website."],
      ["TVS Motor", "https://www.tvsmotor.com/", "Use official TVS website for two-wheeler models and service."],
      ["Bajaj Auto", "https://www.bajajauto.com/", "Use official Bajaj Auto website."],
      ["Royal Enfield", "https://www.royalenfield.com/in/en/", "Use official Royal Enfield India website."],
      ["Ather Energy", "https://www.atherenergy.com/", "Use official Ather electric scooter website."],
    ]),

    "Commercial Vehicles": makeLinks([
      ["Tata Motors Commercial Vehicles", "https://trucks.tatamotors.com/", "Use official Tata commercial vehicle website."],
      ["Ashok Leyland", "https://www.ashokleyland.com/", "Use official Ashok Leyland commercial vehicle website."],
      ["Eicher Trucks and Buses", "https://www.eichertrucksandbuses.com/", "Use official Eicher commercial vehicle website."],
      ["BharatBenz", "https://www.bharatbenz.com/", "Use official BharatBenz commercial vehicle website."],
      ["Mahindra Truck and Bus", "https://www.mahindratruckandbus.com/", "Use official Mahindra commercial vehicle website."],
    ]),

    "Vehicle Finance": makeLinks([
      ["SBI Auto Loan", "https://sbi.co.in/web/personal-banking/loans/auto-loans", "Use SBI auto loan page and compare interest, processing fees, and eligibility."],
      ["HDFC Bank Car Loan", "https://www.hdfcbank.com/personal/borrow/popular-loans/car-loan", "Use HDFC car loan page for eligibility and loan details."],
      ["ICICI Bank Car Loan", "https://www.icicibank.com/personal-banking/loans/car-loan", "Use ICICI Bank car loan services."],
      ["Axis Bank Car Loan", "https://www.axisbank.com/retail/loans/car-loan", "Use Axis Bank car loan information."],
      ["Bajaj Finserv", "https://www.bajajfinserv.in/", "Use for finance products and vehicle-related loan information."],
    ]),

    "Logistics & Delivery": makeLinks([
      ["Porter", "https://porter.in/", "Use for mini-truck, bike, packers-movers, and logistics services."],
      ["Delhivery", "https://www.delhivery.com/", "Use for parcel, logistics, and supply chain services."],
      ["Blue Dart", "https://www.bluedart.com/", "Use for courier and logistics services."],
      ["DTDC", "https://www.dtdc.in/", "Use for courier, parcel, and logistics support."],
      ["Shiprocket", "https://www.shiprocket.in/", "Use for shipping and delivery management services."],
    ]),

    "Roadside Assistance": makeLinks([
      ["ReadyAssist", "https://www.readyassist.in/", "Use for roadside assistance for cars and bikes."],
      ["Cross Roads", "https://www.crossroadshelpline.com/", "Use for roadside assistance and vehicle support services."],
      ["GoMechanic RSA", "https://gomechanic.in/", "Use for vehicle service and roadside support."],
      ["Pitstop", "https://www.getpitstop.com/", "Use for car repair and service support."],
      ["NHAI", "https://nhai.gov.in/", "Use official NHAI source for highway support information."],
    ]),
  };

  const vehiclesTrafficData = Object.fromEntries(
    Object.entries(sectorBaseData).map(([sector, items]) => {
      const merged = [
        ...items,
        ...officialCommonLinks.filter(
          (common) => !items.some((item) => item.url === common.url)
        ),
      ];

      return [sector, merged.slice(0, 30)];
    })
  );

  const sectors = Object.keys(vehiclesTrafficData);

  const filteredItems = vehiclesTrafficData[selectedSector].filter((item) => {
    const q = searchText.toLowerCase().trim();

    if (!q) return true;

    return (
      item.name.toLowerCase().includes(q) ||
      item.guidelines.toLowerCase().includes(q) ||
      item.url.toLowerCase().includes(q)
    );
  });

  const openLink = (url) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="vehicles-page">
      <div className="vehicles-hero">
        <div>
          <h1>🚦 Vehicles & Traffic Service Hub</h1>
          <p>
            Access 25 professional sectors with 30 verified HTTPS service links
            per sector, including vehicle services, driving licence, RC,
            challan, FASTag, PUC, insurance, road safety, EV, finance,
            logistics, and roadside support.
          </p>
        </div>

        <div className="vehicles-stats-box">
          <strong>{sectors.length}</strong>
          <span>Sectors</span>
          <strong>30</strong>
          <span>Links / Sector</span>
        </div>
      </div>

      <div className="vehicles-search-box">
        <input
          type="text"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search vehicle services, challan, licence, FASTag, insurance, PUC, EV, finance..."
        />
      </div>

      <div className="vehicles-tabs">
        {sectors.map((sector) => (
          <button
            key={sector}
            type="button"
            className={
              selectedSector === sector ? "vehicles-tab active" : "vehicles-tab"
            }
            onClick={() => {
              setSelectedSector(sector);
              setSearchText("");
            }}
          >
            {sector}
          </button>
        ))}
      </div>

      <div className="vehicles-summary">
        <div>
          <h2>{selectedSector}</h2>
          <p>
            Showing {filteredItems.length} of{" "}
            {vehiclesTrafficData[selectedSector].length} services
          </p>
        </div>

        <span className="vehicles-sector-badge">
          Professional Guidelines Included
        </span>
      </div>

      <div className="vehicles-grid">
        {filteredItems.map((item, index) => (
          <div className="vehicles-card" key={`${item.name}-${index}`}>
            <div className="vehicles-card-top">
              <div className="vehicles-icon">🚗</div>
              <span>#{index + 1}</span>
            </div>

            <h3>{item.name}</h3>

            <p>
              <strong>Guidelines:</strong> {item.guidelines}
            </p>

            <div className="vehicles-url">{item.url}</div>

            <button
              type="button"
              className="vehicles-open-btn"
              onClick={() => openLink(item.url)}
            >
              Open Website
            </button>
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="vehicles-empty">
          No vehicle or traffic service found. Try searching challan, licence,
          insurance, FASTag, PUC, road safety, EV, finance, or emergency.
        </div>
      )}
    </div>
  );
}


function LandRiskCheck() {
  const makeLinks = (items) =>
    items.map(([name, url, instruction, guideline]) => ({
      name,
      url,
      instruction,
      guideline,
    }));

  const commonGovLinks = makeLinks([
    ["Department of Land Resources", "https://dolr.gov.in/", "Use this for DILRMP, land reforms, ULPIN, NGDRS, and national land-resource policy information.", "Use this as national guidance; final parcel verification must be done on the correct State/UT portal."],
    ["DILRMP MIS", "https://dilrmp.gov.in/", "Use this for Digital India Land Records Modernization Programme status and reports.", "Good for programme status, not final land ownership proof."],
    ["India.gov.in Land Services", "https://services.india.gov.in/service/listing?cat_id=100&ln=en&sort=hit_count%40desc", "Use this national service listing to find land and water-resource services across India.", "Use this as fallback if any State/UT link changes."],
    ["India.gov.in", "https://www.india.gov.in/", "Use this as the national government services gateway.", "Always prefer official government links over third-party portals."],
    ["NGDRS", "https://ngdrs.gov.in/", "Use this National Generic Document Registration System where applicable.", "Registration records must match land records, survey number, and land use."],
    ["DigiLocker", "https://www.digilocker.gov.in/", "Use this to store and verify supported digital documents.", "Digital documents should be cross-checked with the issuing department."],
    ["UMANG", "https://web.umang.gov.in/", "Use this to access supported government services.", "Search for state-specific land, registration, or municipal services where available."],
    ["CPGRAMS", "https://pgportal.gov.in/", "Use this to submit public grievances to government departments.", "Submit factual evidence only: location, photos, survey number, and documents."],
    ["Online RTI", "https://rtionline.gov.in/", "Use this for RTI applications to central public authorities.", "For State/UT records, use the relevant state RTI route if needed."],
    ["eCourts Services", "https://services.ecourts.gov.in/", "Use this to check whether a property or land dispute is already in court.", "Active litigation means the land/property should be marked as disputed."],
    ["Supreme Court of India", "https://www.sci.gov.in/", "Use this for official Supreme Court information.", "Use only for official court references."],
    ["NALSA", "https://nalsa.gov.in/", "Use this for national free legal aid information.", "Eligible citizens can seek legal aid in land, eviction, and encroachment disputes."],
    ["India Code", "https://www.indiacode.nic.in/", "Use this to read central laws and acts.", "Legal interpretation should be verified by a lawyer or competent authority."],
    ["eGazette", "https://egazette.nic.in/", "Use this for official central gazette notifications.", "Gazette notifications may be relevant for land acquisition, reserved land, or public projects."],
    ["PARIVESH", "https://parivesh.nic.in/", "Use this for environment, forest, wildlife, and CRZ clearance information.", "Restricted land occupation needs official clearance verification."],
    ["PARIVESH 2.0", "https://cpc.parivesh.nic.in/", "Use this for clearance proposal tracking and submission information.", "Missing clearance in restricted areas is a high-risk signal."],
    ["Forest Clearance", "https://forestsclearance.nic.in/", "Use this for forest clearance information.", "Forest/deemed forest land needs official clearance."],
    ["Environment Clearance", "https://environmentclearance.nic.in/", "Use this for environment-clearance information.", "Large projects or restricted land use may require clearance."],
    ["MoEFCC", "https://moef.gov.in/", "Use this for environment, forest, wildlife, wetland, and notification information.", "Use with State/UT forest and revenue records."],
    ["Wetlands of India", "https://indianwetlands.in/", "Use this for wetland information and knowledge resources.", "Lake/wetland occupation is high risk until official survey confirms."],
    ["India WRIS", "https://indiawris.gov.in/", "Use this for water-resource information.", "Use as supporting reference, not final legal boundary proof."],
    ["Bhuvan NRSC", "https://bhuvan.nrsc.gov.in/", "Use this for satellite and geospatial reference.", "Satellite data is preliminary; final legal boundary needs official survey."],
    ["Survey of India", "https://surveyofindia.gov.in/", "Use this for official mapping reference.", "Local revenue/survey records are needed for parcel-level decisions."],
    ["OpenStreetMap", "https://www.openstreetmap.org/", "Use this only as preliminary map reference.", "OSM is not final legal proof."],
    ["MoHUA", "https://mohua.gov.in/", "Use this for urban affairs and housing information.", "Building approval must be verified with local body/development authority."],
    ["PMAY Urban", "https://pmay-urban.gov.in/", "Use this for PMAY Urban scheme information.", "Scheme eligibility does not automatically prove land/building legality."],
    ["Smart Cities Mission", "https://smartcities.gov.in/", "Use this for urban project information.", "Not a building approval portal; use local authority records."],
    ["Ministry of Road Transport and Highways", "https://morth.gov.in/", "Use this for national road and transport information.", "Road/right-of-way encroachment must be verified with competent authority."],
    ["NHAI", "https://nhai.gov.in/", "Use this for national highway information.", "Occupation on highway/right-of-way land is high risk."],
    ["National Consumer Helpline", "https://consumerhelpline.gov.in/", "Use this for consumer/service complaints.", "Useful for fraud or misleading property-service complaints."],
  ]);

  const stateLinksAM = makeLinks([
    ["Andhra Pradesh - Meebhoomi", "https://meebhoomi.ap.gov.in/", "Check ROR, Adangal, and land details.", "Verify survey number, village, owner, mutation, and land type."],
    ["Arunachal Pradesh - Land Management", "https://land.arunachal.gov.in/", "Check land/revenue services.", "If records are not online, verify with district land office."],
    ["Assam - Mission Basundhara", "https://basundhara.assam.gov.in/", "Use for Assam land services.", "Check mutation, ownership, and official application status."],
    ["Bihar - Bihar Bhumi", "https://biharbhumi.bihar.gov.in/", "Check Bihar jamabandi, mutation, and land details.", "Match khata, khesra, jamabandi, and owner details."],
    ["Chhattisgarh - Bhuiyan", "https://bhuiyan.cg.nic.in/", "Check Chhattisgarh land records and maps.", "Verify land classification and ownership."],
    ["Goa - DSLR", "https://dslr.goa.gov.in/", "Check Goa survey and land records.", "Confirm survey plan and property boundary."],
    ["Gujarat - AnyROR", "https://anyror.gujarat.gov.in/", "Check 7/12, 8A, and property card services.", "Verify land use, ownership, and record consistency."],
    ["Haryana - Jamabandi", "https://jamabandi.nic.in/", "Check Haryana jamabandi and mutation records.", "Verify ownership, mutation, and land use."],
    ["Himachal Pradesh - Himbhoomi", "https://himbhoomilmk.nic.in/", "Check HP land records.", "Confirm khasra, owner, and land classification."],
    ["Jharkhand - Jharbhoomi", "https://jharbhoomi.jharkhand.gov.in/", "Check Jharkhand land records.", "Verify khata, plot, owner, and land type."],
    ["Karnataka - Bhoomi", "https://landrecords.karnataka.gov.in/", "Check Karnataka RTC, mutation, and survey services.", "Use only as part of all-India coverage; verify RTC and mutation."],
    ["Kerala - e-Rekha", "https://erekha.kerala.gov.in/", "Check Kerala survey and land records.", "Verify survey sketch, ownership, and land type."],
    ["Madhya Pradesh - MP Bhulekh", "https://mpbhulekh.gov.in/", "Check MP khasra, khatauni, and land records.", "Verify khasra, owner, land use, and mutation."],
    ["Maharashtra - Mahabhumi", "https://bhulekh.mahabhumi.gov.in/", "Check Maharashtra 7/12 and 8A records.", "Check 7/12 extract, mutation entries, and land classification."],
    ["Manipur - Loucha Pathap", "https://louchapathap.nic.in/", "Check Manipur land records.", "Verify patta, dag, ownership, and land type."],
  ]);

  const stateLinksNZ = makeLinks([
    ["Meghalaya - Government Portal", "https://meghalaya.gov.in/", "Find land/revenue services and district contacts.", "If records are not online, verify through district revenue office."],
    ["Mizoram - Land Revenue", "https://landrevenue.mizoram.gov.in/", "Check Mizoram land revenue information.", "Confirm ownership and permission with official records."],
    ["Nagaland - Land Records & Survey", "https://dlrs.nagaland.gov.in/", "Check Nagaland land and survey information.", "Verify title and survey status officially."],
    ["Odisha - Bhulekh", "https://bhulekh.ori.nic.in/", "Check Odisha ROR and map services.", "Check khatian, plot, tenant, and land type."],
    ["Punjab - Jamabandi", "https://jamabandi.punjab.gov.in/", "Check Punjab jamabandi and mutation records.", "Confirm owner, khasra, mutation, and property history."],
    ["Rajasthan - Apna Khata", "https://apnakhata.rajasthan.gov.in/", "Check Rajasthan jamabandi and khasra details.", "Verify landholder, khasra, area, and land type."],
    ["Sikkim - Land Revenue", "https://sikkimlrdm.gov.in/", "Check Sikkim land revenue department information.", "Confirm land-use status with official department records."],
    ["Tamil Nadu - eServices Land Records", "https://eservices.tn.gov.in/", "Check Tamil Nadu Patta, Chitta, FMB, and TSLR.", "Verify patta/chitta, survey number, subdivision, and FMB."],
    ["Telangana - Dharani", "https://dharani.telangana.gov.in/", "Check Telangana land and registration services.", "Verify ownership, survey, registration, and land classification."],
    ["Tripura - Jami Tripura", "https://jami.tripura.gov.in/", "Check Tripura land records.", "Verify plot, khatian, owner, and land classification."],
    ["Uttar Pradesh - UP Bhulekh", "https://upbhulekh.gov.in/", "Check UP khatauni and land records.", "Verify khasra, khatauni, owner, and land category."],
    ["Uttarakhand - Bhulekh", "https://bhulekh.uk.gov.in/", "Check Uttarakhand land records.", "Check khata, khasra, owner, and land-use details."],
    ["West Bengal - Banglarbhumi", "https://banglarbhumi.gov.in/", "Check West Bengal plot and khatian information.", "Verify plot, khatian, mouza, ownership, and classification."],
    ["Delhi - Land Records", "https://dlrc.delhigovt.nic.in/", "Check Delhi land and revenue records.", "Check khasra, khatauni, ownership, and revenue details."],
    ["Jammu & Kashmir - Land Records", "https://landrecords.jk.gov.in/", "Check J&K land records.", "Verify jamabandi, khasra, owner, and land classification."],
    ["Ladakh - Government Portal", "https://ladakh.nic.in/", "Find Ladakh land/revenue services and district contacts.", "Verify exact land status with local revenue office."],
    ["Puducherry - Nilamagal", "https://nilamagal.py.gov.in/", "Check Puducherry land records.", "Check patta, survey, owner, and property details."],
    ["Chandigarh - Government Portal", "https://chandigarh.gov.in/", "Find Chandigarh revenue and property services.", "Verify property details with estate/revenue authority."],
    ["Andaman & Nicobar - Land Records", "https://db.and.nic.in/landrecords/", "Check Andaman & Nicobar land records.", "Verify survey, ownership, and land use."],
    ["Dadra & Nagar Haveli and Daman & Diu", "https://dnh.gov.in/", "Find UT revenue and land services.", "Confirm status with UT revenue department."],
    ["Lakshadweep - Government Portal", "https://lakshadweep.gov.in/", "Find Lakshadweep administration and revenue information.", "Verify land status with official island administration records."],
  ]);

  const sectorBaseData = {
    "State Land Records A-M": stateLinksAM,
    "State / UT Land Records N-Z": stateLinksNZ,

    "Government Land": makeLinks([
      ["DoLR Land Reforms", "https://dolr.gov.in/", "Check national land-resource policy and land reform initiatives.", "Use State/UT land records for final parcel verification."],
      ["DILRMP MIS", "https://dilrmp.gov.in/", "Check land-record modernization status.", "Use as background, not final ownership proof."],
      ["India.gov.in Land Services", "https://services.india.gov.in/service/listing?cat_id=100&ln=en&sort=hit_count%40desc", "Find official land services by State/UT.", "Select the correct State/UT service."],
      ["CPGRAMS", "https://pgportal.gov.in/", "File grievance for suspected public land occupation.", "Attach location, survey number, photos, and documents."],
      ["Online RTI", "https://rtionline.gov.in/", "Request official information from central public authorities.", "Use State RTI for State/UT land departments."],
    ]),

    "Registration & EC": makeLinks([
      ["NGDRS", "https://ngdrs.gov.in/", "Check document registration system information.", "Registration must match land record and survey number."],
      ["DigiLocker", "https://www.digilocker.gov.in/", "Store and verify digital documents.", "Cross-check with issuing authority."],
      ["UMANG", "https://web.umang.gov.in/", "Access supported government services.", "Search for property/registration services by State."],
      ["India.gov.in", "https://www.india.gov.in/", "Find official government services.", "Avoid unofficial property verification sites."],
      ["DoLR", "https://dolr.gov.in/", "Check NGDRS and e-registration initiatives.", "Use as national reference."],
    ]),

    "Building Approval": makeLinks([
      ["MoHUA", "https://mohua.gov.in/", "Use for urban affairs and housing information.", "Building approval must be checked with local body."],
      ["PMAY Urban", "https://pmay-urban.gov.in/", "Check PMAY Urban scheme information.", "Scheme eligibility is not land legality proof."],
      ["Smart Cities Mission", "https://smartcities.gov.in/", "Check city project information.", "Not a building approval certificate."],
      ["India.gov.in Services", "https://services.india.gov.in/", "Find municipal and civic services.", "Use State/city local body portal for approval status."],
      ["National Building Code BIS", "https://www.bis.gov.in/", "Use BIS for standards references.", "Local building rules and sanctioned plan are final."],
    ]),

    "Lake & Wetland": makeLinks([
      ["Wetlands of India", "https://indianwetlands.in/", "Check wetland information and resources.", "Occupation near lakes/wetlands is high risk until official survey confirms."],
      ["MoEFCC", "https://moef.gov.in/", "Check environment and wetland rules.", "Verify with State wetland authority and revenue records."],
      ["Bhuvan NRSC", "https://bhuvan.nrsc.gov.in/", "Use satellite/geospatial reference.", "Not final legal boundary proof."],
      ["India WRIS", "https://indiawris.gov.in/", "Check water-resource information.", "Use as supporting reference."],
      ["OpenStreetMap", "https://www.openstreetmap.org/", "Use as preliminary map layer.", "Not final legal proof."],
    ]),

    "Forest & Eco Zone": makeLinks([
      ["PARIVESH", "https://parivesh.nic.in/", "Check forest, wildlife, environment, and CRZ clearances.", "Restricted areas need clearance verification."],
      ["PARIVESH 2.0", "https://cpc.parivesh.nic.in/", "Track proposals and clearance workflows.", "Missing clearance means high risk."],
      ["Forest Clearance", "https://forestsclearance.nic.in/", "Check forest clearance information.", "Forest land occupation needs clearance."],
      ["Environment Clearance", "https://environmentclearance.nic.in/", "Check environment clearance information.", "Large/restricted projects may require EC."],
      ["MoEFCC", "https://moef.gov.in/", "Read environmental rules and notifications.", "Use with State forest/revenue records."],
    ]),

    "Road & Drain": makeLinks([
      ["MoRTH", "https://morth.gov.in/", "Check road and transport policy information.", "Local road/drain occupation requires local body and survey verification."],
      ["NHAI", "https://nhai.gov.in/", "Check national highway information.", "Highway/right-of-way occupation is high risk."],
      ["MoHUA", "https://mohua.gov.in/", "Check urban affairs and city infrastructure information.", "Urban public utility land must be verified locally."],
      ["India.gov.in Services", "https://services.india.gov.in/", "Find civic services by State/UT.", "Use correct city/ULB portal for complaints."],
      ["CPGRAMS", "https://pgportal.gov.in/", "File grievance with evidence.", "Use factual evidence and exact location."],
    ]),

    "Complaint & RTI": makeLinks([
      ["CPGRAMS", "https://pgportal.gov.in/", "Submit public grievance.", "Attach survey number, coordinates, documents, and photos."],
      ["Online RTI", "https://rtionline.gov.in/", "Request official information.", "Use State RTI for State/UT records."],
      ["National Consumer Helpline", "https://consumerhelpline.gov.in/", "Report service/fraud complaints.", "Useful for fake property-service complaints."],
      ["Cyber Crime Portal", "https://cybercrime.gov.in/", "Report online land/document fraud.", "Use when fraud is cyber-related."],
      ["India.gov.in", "https://www.india.gov.in/", "Find official portals.", "Use verified government links only."],
    ]),

    "Court & Legal Aid": makeLinks([
      ["eCourts Services", "https://services.ecourts.gov.in/", "Check court case status.", "Active case means disputed."],
      ["Supreme Court of India", "https://www.sci.gov.in/", "Use official Supreme Court information.", "Use only for official court references."],
      ["NALSA", "https://nalsa.gov.in/", "Find legal aid information.", "Eligible citizens can seek free legal aid."],
      ["India Code", "https://www.indiacode.nic.in/", "Read central laws and acts.", "Get legal interpretation from qualified authority."],
      ["eGazette", "https://egazette.nic.in/", "Check central gazette notifications.", "Useful for acquisition/reservation notifications."],
    ]),

    "Urban Local Body": makeLinks([
      ["MoHUA", "https://mohua.gov.in/", "Use for urban governance and housing information.", "Final approval comes from local authority."],
      ["India.gov.in Municipal Services", "https://services.india.gov.in/", "Find ULB services by State/UT.", "Search city-level property, tax, and building approval services."],
      ["PMAY Urban", "https://pmay-urban.gov.in/", "Check official urban housing scheme information.", "Scheme benefit is not land ownership proof."],
      ["Smart Cities Mission", "https://smartcities.gov.in/", "Check smart city projects.", "Project info is not building permission."],
      ["CPGRAMS", "https://pgportal.gov.in/", "File grievance if department route is unclear.", "Attach facts and evidence."],
    ]),

    "Rural Land Use": makeLinks([
      ["DoLR", "https://dolr.gov.in/", "Check rural land reforms and records initiatives.", "Use State/UT portal for exact parcel."],
      ["DILRMP", "https://dilrmp.gov.in/", "Check modernization status.", "Programme status is not ownership proof."],
      ["India.gov.in Land Services", "https://services.india.gov.in/service/listing?cat_id=100&ln=en&sort=hit_count%40desc", "Find rural land services.", "Select correct State/UT service."],
      ["PMAY Gramin", "https://pmayg.nic.in/", "Check rural housing scheme information.", "Housing scheme support does not prove land title."],
      ["Online RTI", "https://rtionline.gov.in/", "Request official information where applicable.", "Use correct authority."],
    ]),

    "Tribal / Scheduled Areas": makeLinks([
      ["Ministry of Tribal Affairs", "https://tribal.nic.in/", "Check tribal welfare and policy information.", "Scheduled-area land rules require special verification."],
      ["India Code", "https://www.indiacode.nic.in/", "Read relevant central laws.", "Legal interpretation must be verified."],
      ["eCourts", "https://services.ecourts.gov.in/", "Check disputes.", "Disputed matters need court/legal review."],
      ["DoLR", "https://dolr.gov.in/", "Check land reform context.", "Use State/UT-specific laws and records."],
      ["NALSA", "https://nalsa.gov.in/", "Find legal aid.", "Use for vulnerable citizens needing legal support."],
    ]),

    "Coastal / CRZ": makeLinks([
      ["PARIVESH", "https://parivesh.nic.in/", "Check CRZ/environment clearance information.", "Coastal-zone construction needs clearance verification."],
      ["MoEFCC", "https://moef.gov.in/", "Check CRZ rules and notifications.", "Use official notifications and coastal authority records."],
      ["Environment Clearance", "https://environmentclearance.nic.in/", "Check EC information.", "Missing clearance means high risk."],
      ["Bhuvan", "https://bhuvan.nrsc.gov.in/", "Use geospatial reference.", "Not final legal proof."],
      ["India WRIS", "https://indiawris.gov.in/", "Check water resources context.", "Use as supporting reference."],
    ]),

    "Industrial / Commercial Land": makeLinks([
      ["Invest India", "https://www.investindia.gov.in/", "Check investment and industrial support information.", "Industrial land still needs title, conversion, and local approvals."],
      ["Startup India", "https://www.startupindia.gov.in/", "Check startup resources.", "Not land approval proof."],
      ["MSME", "https://msme.gov.in/", "Check MSME information.", "Business registration does not prove land legality."],
      ["PARIVESH", "https://parivesh.nic.in/", "Check environmental clearance.", "Industrial activity may need EC/consent."],
      ["India.gov.in Services", "https://services.india.gov.in/", "Find official services.", "Use State industrial and pollution-control portals too."],
    ]),

    "Mining / Quarry Land": makeLinks([
      ["Ministry of Mines", "https://mines.gov.in/", "Check mining policy and official information.", "Mining/quarry occupation requires lease and clearances."],
      ["Indian Bureau of Mines", "https://ibm.gov.in/", "Check mining regulation information.", "Verify lease and statutory compliance."],
      ["PARIVESH", "https://parivesh.nic.in/", "Check clearance information.", "Mining often needs environment/forest clearance."],
      ["Environment Clearance", "https://environmentclearance.nic.in/", "Check EC status.", "Missing EC means high risk."],
      ["eCourts", "https://services.ecourts.gov.in/", "Check legal disputes.", "Litigation means disputed status."],
    ]),

    "Disaster / Flood Risk": makeLinks([
      ["NDMA", "https://ndma.gov.in/", "Check disaster management information.", "Flood-prone or hazard-zone occupation needs risk review."],
      ["India WRIS", "https://indiawris.gov.in/", "Check water resource information.", "Use for flood/water context."],
      ["Bhuvan", "https://bhuvan.nrsc.gov.in/", "Use satellite and map reference.", "Not final legal boundary proof."],
      ["MoEFCC", "https://moef.gov.in/", "Check environmental guidance.", "Combine with local disaster authority records."],
      ["CPGRAMS", "https://pgportal.gov.in/", "File grievance if public safety risk exists.", "Attach evidence and location."],
    ]),

    "Public Utility Land": makeLinks([
      ["MoHUA", "https://mohua.gov.in/", "Check urban public infrastructure information.", "Parks, roads, drains, and public utilities require local authority verification."],
      ["India.gov.in Services", "https://services.india.gov.in/", "Find civic services.", "Use State/city portal for utility-land complaints."],
      ["DoLR", "https://dolr.gov.in/", "Check land-resource policy context.", "Final classification comes from State/UT land records."],
      ["CPGRAMS", "https://pgportal.gov.in/", "Submit public utility encroachment grievance.", "Include maps, photos, coordinates, and documents."],
      ["eCourts", "https://services.ecourts.gov.in/", "Check dispute status.", "Active case means disputed."],
    ]),

    "Fraud / Fake Documents": makeLinks([
      ["Cyber Crime Portal", "https://cybercrime.gov.in/", "Report online document fraud or fake land portals.", "Use when fraud is online/cyber-related."],
      ["National Consumer Helpline", "https://consumerhelpline.gov.in/", "Report misleading service or payment fraud.", "Useful for property-service scams."],
      ["DigiLocker", "https://www.digilocker.gov.in/", "Verify supported digital documents.", "Fake PDFs must be checked with issuing authority."],
      ["eCourts", "https://services.ecourts.gov.in/", "Check legal dispute.", "Fraud allegations may require police/court verification."],
      ["CPGRAMS", "https://pgportal.gov.in/", "Submit grievance to concerned authority.", "Attach proof and avoid unsupported claims."],
    ]),

    "Final Risk Checklist": makeLinks([
      ["State/UT Land Portal", "https://services.india.gov.in/service/listing?cat_id=100&ln=en&sort=hit_count%40desc", "Find correct State/UT land portal.", "First verify ownership and land classification."],
      ["Registration Portal / NGDRS", "https://ngdrs.gov.in/", "Check registration workflow.", "Deed must match land record."],
      ["eCourts", "https://services.ecourts.gov.in/", "Check court dispute.", "Active litigation means not clear."],
      ["PARIVESH", "https://parivesh.nic.in/", "Check restricted clearances.", "Forest/CRZ/wetland area needs clearance verification."],
      ["CPGRAMS", "https://pgportal.gov.in/", "File official grievance.", "Ask for inspection, not personal accusation."],
    ]),
  };

  const landRiskData = Object.fromEntries(
    Object.entries(sectorBaseData).map(([sector, items]) => {
      const merged = [
        ...items,
        ...commonGovLinks.filter(
          (common) => !items.some((item) => item.url === common.url)
        ),
      ];

      return [sector, merged.slice(0, 30)];
    })
  );

  const sectors = Object.keys(landRiskData);
  const [selectedSector, setSelectedSector] = useState(sectors[0]);
  const [searchText, setSearchText] = useState("");

  const filteredItems = landRiskData[selectedSector].filter((item) => {
    const q = searchText.toLowerCase().trim();
    if (!q) return true;

    return (
      item.name.toLowerCase().includes(q) ||
      item.url.toLowerCase().includes(q) ||
      item.instruction.toLowerCase().includes(q) ||
      item.guideline.toLowerCase().includes(q)
    );
  });

  const openLink = (url) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="occupation-page">
      <div className="occupation-hero">
        <div>
          <h1>🏘️ Land Risk</h1>
          <p>
            All-India land occupation risk verification hub with active tabs,
            State/UT land-record portals, government land checks, lake/wetland
            checks, forest/eco-zone checks, road/drain checks, complaints, RTI,
            court verification, and legal-aid resources.
          </p>
        </div>

        <div className="occupation-stat-box">
          <strong>{sectors.length}</strong>
          <span>Sectors</span>
          <strong>30</strong>
          <span>Links / Sector</span>
        </div>
      </div>

      <div className="occupation-warning">
        <strong>Important:</strong> Aidoryx should not declare any citizen guilty
        or any house finally illegal. This tab gives preliminary verification
        guidance only. Final decision must come from Revenue Department, Survey
        Department, local authority, court, or competent government office.
      </div>

      <input
        className="occupation-search"
        type="text"
        placeholder="Search: state name, land record, government land, lake, forest, road, court, RTI..."
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
      />

      <div className="occupation-tabs">
        {sectors.map((sector) => (
          <button
            key={sector}
            type="button"
            className={
              selectedSector === sector
                ? "occupation-tab active"
                : "occupation-tab"
            }
            onClick={() => {
              setSelectedSector(sector);
              setSearchText("");
            }}
          >
            {sector}
          </button>
        ))}
      </div>

      <div className="occupation-summary">
        <div>
          <h2>{selectedSector}</h2>
          <p>
            Showing {filteredItems.length} of {landRiskData[selectedSector].length}
            official verification resources.
          </p>
        </div>

        <span className="occupation-active-badge">Active Government Links</span>
      </div>

      <div className="occupation-grid">
        {filteredItems.map((item, index) => (
          <div className="occupation-card" key={`${item.name}-${index}`}>
            <div className="occupation-card-top">
              <div className="occupation-icon">🏛️</div>
              <span>#{index + 1}</span>
            </div>

            <h3>{item.name}</h3>

            <p>
              <strong>Instructions:</strong> {item.instruction}
            </p>

            <p>
              <strong>Guidelines:</strong> {item.guideline}
            </p>

            <div className="occupation-url">{item.url}</div>

            <button
              type="button"
              className="occupation-open-btn"
              onClick={() => openLink(item.url)}
            >
              Open Government Portal
            </button>
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="occupation-empty">
          No resource found. Try searching state name, land record, government
          land, lake, forest, court, RTI, complaint, road, drain, or registration.
        </div>
      )}
    </div>
  );
}



function NearbyPlaces() {
  const [placeType, setPlaceType] = useState("hospital");
  const [places, setPlaces] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [message, setMessage] = useState("");

  const [userLocation, setUserLocation] = useState(null);
  const [routeLine, setRouteLine] = useState([]);
  const [routeInfo, setRouteInfo] = useState(null);
  const [routeSteps, setRouteSteps] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);

  const [placesLoading, setPlacesLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [routeLoading, setRouteLoading] = useState(false);

  const GRAPH_HOPPER_API_KEY = import.meta.env.VITE_GRAPHHOPPER_API_KEY;

  const placeTypeLabels = {
    hospital: "Hospitals",
    police: "Police Stations",
    pharmacy: "Pharmacies",
  };

  const getDistanceKm = (lat1, lon1, lat2, lon2) => {
    const earthRadiusKm = 6371;

    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return earthRadiusKm * c;
  };

  const buildAddress = (tags = {}) => {
    const parts = [
      tags["addr:housenumber"],
      tags["addr:street"],
      tags["addr:suburb"],
      tags["addr:city"],
      tags["addr:postcode"],
    ].filter(Boolean);

    return parts.length > 0 ? parts.join(", ") : "Address not available";
  };

  const clearRouteData = () => {
    setRouteLine([]);
    setRouteInfo(null);
    setRouteSteps([]);
    setSelectedPlace(null);
  };

  const refreshDistancesAfterLocation = (location, currentPlaces) => {
    return currentPlaces
      .map((place) => {
        const lat = Number(place.lat);
        const lng = Number(place.lng);

        if (Number.isNaN(lat) || Number.isNaN(lng)) {
          return place;
        }

        return {
          ...place,
          distance: getDistanceKm(
            location.lat,
            location.lng,
            lat,
            lng
          ).toFixed(2),
        };
      })
      .sort((a, b) => {
        if (a.distance === "Click Get Live Location") return 1;
        if (b.distance === "Click Get Live Location") return -1;
        return Number(a.distance) - Number(b.distance);
      });
  };

  const getLiveLocation = () => {
    if (!navigator.geolocation) {
      alert("Your browser does not support live location");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const liveLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        setUserLocation(liveLocation);

        /*
          Important:
          Do not clear places here.
          If user searched first, results must stay visible.
          We only refresh their distance after live location loads.
        */
        setPlaces((oldPlaces) =>
          refreshDistancesAfterLocation(liveLocation, oldPlaces)
        );

        setRouteLine([]);
        setRouteInfo(null);
        setRouteSteps([]);
        setSelectedPlace(null);

        setMessage(
          "Live location loaded successfully. Now search any place or click Get Route on existing results."
        );
      },
      (error) => {
        console.error(error);
        setMessage("Please allow location permission in browser.");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const findNearbyPlaces = async () => {
    if (!userLocation) {
      alert("Please click Get Live Location first.");
      return;
    }

    try {
      setPlacesLoading(true);
      setPlaces([]);
      clearRouteData();

      const radius = 5000;

      const overpassQuery = `
        [out:json][timeout:25];
        (
          node["amenity"="${placeType}"](around:${radius},${userLocation.lat},${userLocation.lng});
          way["amenity"="${placeType}"](around:${radius},${userLocation.lat},${userLocation.lng});
          relation["amenity"="${placeType}"](around:${radius},${userLocation.lat},${userLocation.lng});
        );
        out center tags;
      `;

      const response = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        },
        body: `data=${encodeURIComponent(overpassQuery)}`,
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("Overpass API Error:", data);
        alert("Nearby places API failed. Try again after some time.");
        return;
      }

      const realPlaces = (data.elements || [])
        .map((item) => {
          const lat = item.lat || item.center?.lat;
          const lng = item.lon || item.center?.lon;

          if (!lat || !lng) return null;

          const distance = getDistanceKm(
            userLocation.lat,
            userLocation.lng,
            Number(lat),
            Number(lng)
          );

          return {
            id: item.id,
            name:
              item.tags?.name ||
              item.tags?.operator ||
              `${placeTypeLabels[placeType].slice(0, -1)} ${item.id}`,
            address: buildAddress(item.tags),
            lat: Number(lat),
            lng: Number(lng),
            type: placeType,
            distance: distance.toFixed(2),
            phone: item.tags?.phone || item.tags?.["contact:phone"] || "",
            website: item.tags?.website || item.tags?.["contact:website"] || "",
          };
        })
        .filter(Boolean)
        .sort((a, b) => Number(a.distance) - Number(b.distance))
        .slice(0, 10);

      setPlaces(realPlaces);

      if (realPlaces.length === 0) {
        setMessage(`No ${placeTypeLabels[placeType]} found within 5 km.`);
      } else {
        setMessage(
          `${realPlaces.length} real ${placeTypeLabels[placeType]} found near your location.`
        );
      }
    } catch (error) {
      console.error("Find nearby places error:", error);
      alert("Failed to find nearby places. Check internet and try again.");
    } finally {
      setPlacesLoading(false);
    }
  };

  const searchAnyPlace = async () => {
    if (!searchText.trim()) {
      alert("Please enter a place name to search.");
      return;
    }

    try {
      setSearchLoading(true);
      setPlaces([]);
      clearRouteData();

      /*
        Important:
        Search normally.
        Do not add "near latitude, longitude" to the text.
        That was the reason search failed after live location.
      */
      const searchQuery = searchText.trim();

      const url =
        `https://nominatim.openstreetmap.org/search?` +
        `format=json` +
        `&q=${encodeURIComponent(searchQuery)}` +
        `&limit=15` +
        `&addressdetails=1`;

      const response = await fetch(url, {
        headers: {
          "Accept-Language": "en",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("Nominatim Search Error:", data);
        alert("Place search failed. Please try again.");
        return;
      }

      const searchedPlaces = (data || [])
        .map((item, index) => {
          const lat = Number(item.lat);
          const lng = Number(item.lon);

          if (Number.isNaN(lat) || Number.isNaN(lng)) return null;

          const distance = userLocation
            ? getDistanceKm(
                userLocation.lat,
                userLocation.lng,
                lat,
                lng
              ).toFixed(2)
            : "Click Get Live Location";

          return {
            id: item.place_id || index,
            name:
              item.name ||
              item.display_name?.split(",")[0] ||
              "Unknown Place",
            address: item.display_name || "Address not available",
            lat,
            lng,
            type: "search",
            distance,
            phone: "",
            website: "",
          };
        })
        .filter(Boolean)
        .sort((a, b) => {
          if (!userLocation) return 0;
          return Number(a.distance) - Number(b.distance);
        })
        .slice(0, 10);

      setPlaces(searchedPlaces);

      if (searchedPlaces.length === 0) {
        setMessage("No places found. Try another search keyword.");
      } else if (!userLocation) {
        setMessage(
          `${searchedPlaces.length} search results found. Click Get Live Location before using Get Route.`
        );
      } else {
        setMessage(
          `${searchedPlaces.length} search results found and sorted by nearest distance.`
        );
      }
    } catch (error) {
      console.error("Search place error:", error);
      alert("Failed to search place. Check internet and try again.");
    } finally {
      setSearchLoading(false);
    }
  };

  const getRouteWithGraphHopper = async (place) => {
    if (!GRAPH_HOPPER_API_KEY) {
      alert(
        "GraphHopper API key missing. Add VITE_GRAPHHOPPER_API_KEY in frontend/.env"
      );
      return;
    }

    if (!userLocation) {
      alert(
        "Please click Get Live Location first. Your searched results will stay visible, then click Get Route again."
      );
      return;
    }

    const destinationLat = Number(place.lat);
    const destinationLng = Number(place.lng);

    if (Number.isNaN(destinationLat) || Number.isNaN(destinationLng)) {
      alert("This place does not have valid latitude and longitude");
      return;
    }

    try {
      setRouteLoading(true);
      setSelectedPlace(place);
      setRouteInfo(null);
      setRouteSteps([]);
      setRouteLine([]);

      const params = new URLSearchParams();
      params.append("point", `${userLocation.lat},${userLocation.lng}`);
      params.append("point", `${destinationLat},${destinationLng}`);
      params.append("profile", "car");
      params.append("locale", "en");
      params.append("points_encoded", "false");
      params.append("instructions", "true");
      params.append("calc_points", "true");
      params.append("key", GRAPH_HOPPER_API_KEY);

      const url = `https://graphhopper.com/api/1/route?${params.toString()}`;

      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        console.error("GraphHopper API error:", data);
        alert(data?.message || "GraphHopper route API failed.");
        return;
      }

      if (!data.paths || data.paths.length === 0) {
        console.log("GraphHopper error:", data);
        alert("Route not found. Check API key or selected place.");
        return;
      }

      const path = data.paths[0];

      const routeCoordinates =
        path.points?.coordinates?.map((coord) => [coord[1], coord[0]]) || [];

      if (routeCoordinates.length === 0) {
        alert("Route coordinates not found from GraphHopper.");
        return;
      }

      setRouteLine(routeCoordinates);

      setRouteInfo({
        distance: (path.distance / 1000).toFixed(2),
        duration: Math.round(path.time / 60000),
      });

      setRouteSteps(path.instructions || []);
      setMessage("Route loaded successfully on map.");
    } catch (error) {
      console.error(error);
      alert("GraphHopper route failed. Check internet or API key.");
    } finally {
      setRouteLoading(false);
    }
  };

  const sendAlert = (place) => {
    const placeMapLink = `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`;

    const userMapLink = userLocation
      ? `https://www.google.com/maps?q=${userLocation.lat},${userLocation.lng}`
      : "Live location not available";

    const sosMessage =
      `Emergency Alert from CivixAI:%0A%0A` +
      `Need help near: ${place.name || "Unknown place"}%0A` +
      `Address: ${place.address || "Address not available"}%0A` +
      `Place Location: ${placeMapLink}%0A%0A` +
      `My Location: ${userMapLink}`;

    window.open(`https://wa.me/?text=${sosMessage}`, "_blank");
  };

  const mapCenter = selectedPlace
    ? [selectedPlace.lat, selectedPlace.lng]
    : userLocation
    ? [userLocation.lat, userLocation.lng]
    : places.length > 0
    ? [places[0].lat, places[0].lng]
    : [12.9716, 77.5946];

  const mapPlaces = selectedPlace ? [selectedPlace] : places;

  return (
    <div>
      <div className="map-only-header">
        <h2>Live Map & Route Navigation</h2>
        <p>
          Search any place, find real nearby hospitals, police stations, and
          pharmacies, then get route navigation using GraphHopper.
        </p>

        <div className="nearby-search-panel">
          <button type="button" className="primary-btn" onClick={getLiveLocation}>
            Get Live Location
          </button>

          <select
            className="input-box"
            value={placeType}
            onChange={(e) => setPlaceType(e.target.value)}
          >
            <option value="hospital">Hospitals</option>
            <option value="police">Police Stations</option>
            <option value="pharmacy">Pharmacies</option>
          </select>

          <button
            type="button"
            className="primary-btn"
            onClick={findNearbyPlaces}
            disabled={placesLoading}
          >
            {placesLoading
              ? "Finding..."
              : `Find Nearby ${placeTypeLabels[placeType]}`}
          </button>
        </div>

        <div className="map-search-box">
          <input
            className="input-box"
            type="text"
            placeholder="Search anything: college, bus stand, railway station, hospital, temple..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                searchAnyPlace();
              }
            }}
          />

          <button
            type="button"
            className="primary-btn"
            onClick={searchAnyPlace}
            disabled={searchLoading}
          >
            {searchLoading ? "Searching..." : "Search Place"}
          </button>
        </div>
      </div>

      {userLocation && (
        <div className="empty-box">
          Live Location: {userLocation.lat}, {userLocation.lng}
        </div>
      )}

      {message && <div className="empty-box">{message}</div>}

      {places.length > 0 && !userLocation && (
        <div className="empty-box">
          Search results are ready. Click Get Live Location before using Get Route.
        </div>
      )}

      <div
        style={{
          height: "430px",
          width: "100%",
          borderRadius: "24px",
          overflow: "hidden",
          marginTop: "20px",
          border: "3px solid #2563eb",
        }}
      >
        <MapContainer
          center={mapCenter}
          zoom={13}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {userLocation && (
            <Marker position={[userLocation.lat, userLocation.lng]}>
              <Popup>Your Live Location</Popup>
            </Marker>
          )}

          {mapPlaces.map((place, index) => (
            <Marker
              key={`${place.id || place.name}-${index}`}
              position={[Number(place.lat), Number(place.lng)]}
            >
              <Popup>
                <strong>{place.name || "Unknown place"}</strong>
                <br />
                {place.address || "Address not available"}
                <br />
                Distance: {place.distance || "N/A"} km
                <br />
                <button
                  type="button"
                  className="route-btn"
                  onClick={() => getRouteWithGraphHopper(place)}
                >
                  Get Route
                </button>
              </Popup>
            </Marker>
          ))}

          {routeLine.length > 0 && (
            <Polyline positions={routeLine} weight={6} opacity={0.9} />
          )}
        </MapContainer>
      </div>

      {selectedPlace && (
        <button
          type="button"
          className="primary-btn"
          style={{ marginTop: "16px" }}
          onClick={() => {
            setSelectedPlace(null);
            setRouteLine([]);
            setRouteInfo(null);
            setRouteSteps([]);
            setMessage("Showing all search or nearby places again.");
          }}
        >
          Show All Places
        </button>
      )}

      {places.length > 0 && (
        <div className="places-grid">
          {places.map((place, index) => (
            <div className="place-card" key={`${place.id || place.name}-${index}`}>
              <h3>
                {place.name || "Unknown place"}
                {place.type === "search" && (
                  <span className="search-result-badge">Search Result</span>
                )}
              </h3>

              <p>{place.address || "Address not available"}</p>

              <p>
                <strong>Distance:</strong> {place.distance} km
              </p>

              {place.phone && (
                <p>
                  <strong>Phone:</strong> {place.phone}
                </p>
              )}

              {place.website && (
                <p>
                  <strong>Website:</strong>{" "}
                  <a href={place.website} target="_blank" rel="noreferrer">
                    Open Website
                  </a>
                </p>
              )}

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`}
                target="_blank"
                rel="noreferrer"
              >
                Open Location
              </a>

              <div className="nearby-action-row">
                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => getRouteWithGraphHopper(place)}
                  disabled={routeLoading}
                >
                  {routeLoading && selectedPlace?.name === place.name
                    ? "Getting Route..."
                    : "Get Route"}
                </button>

                <button
                  type="button"
                  className="primary-btn"
                  onClick={() => sendAlert(place)}
                >
                  Send Alert
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {routeInfo && selectedPlace && (
        <div className="empty-box" style={{ marginTop: "20px" }}>
          <h3>GraphHopper Route Details</h3>

          <p>
            <strong>Destination:</strong> {selectedPlace.name}
          </p>

          <p>
            <strong>Distance:</strong> {routeInfo.distance} km
          </p>

          <p>
            <strong>Estimated Time:</strong> {routeInfo.duration} minutes
          </p>
        </div>
      )}

      {routeSteps.length > 0 && (
        <div className="empty-box" style={{ marginTop: "20px" }}>
          <h3>Turn-by-Turn Directions</h3>

          <ol>
            {routeSteps.map((step, index) => (
              <li key={index} style={{ marginBottom: "8px" }}>
                {step.text} — {(step.distance / 1000).toFixed(2)} km
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}




export default App;
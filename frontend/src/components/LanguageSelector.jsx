import { useEffect, useState } from "react";

const languages = [
  { code: "en", name: "English" },
  { code: "kn", name: "Kannada" },
  { code: "hi", name: "Hindi" },
  { code: "ta", name: "Tamil" },
  { code: "te", name: "Telugu" },
  { code: "ml", name: "Malayalam" },
  { code: "mr", name: "Marathi" },
  { code: "ur", name: "Urdu" },

  { code: "bn", name: "Bengali" },
  { code: "gu", name: "Gujarati" },
  { code: "pa", name: "Punjabi" },
  { code: "or", name: "Odia" },
  { code: "as", name: "Assamese" },
  { code: "sa", name: "Sanskrit" },
  { code: "ne", name: "Nepali" },

  { code: "ar", name: "Arabic" },
  { code: "fr", name: "French" },
  { code: "es", name: "Spanish" },
  { code: "de", name: "German" },
  { code: "it", name: "Italian" },
  { code: "pt", name: "Portuguese" },
  { code: "ru", name: "Russian" },

  { code: "zh-CN", name: "Chinese Simplified" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "id", name: "Indonesian" },
  { code: "tr", name: "Turkish" },
  { code: "th", name: "Thai" },
  { code: "vi", name: "Vietnamese" },
  { code: "sw", name: "Swahili" },
];

export default function LanguageSelector() {
  const [selectedLang, setSelectedLang] = useState(
    localStorage.getItem("civix_language") || "en"
  );

  useEffect(() => {
    window.googleTranslateElementInit = () => {
      if (!document.getElementById("google_translate_element")) return;

      if (!window.google || !window.google.translate) return;

      new window.google.translate.TranslateElement(
        {
          pageLanguage: "en",
          includedLanguages:
            "en,kn,hi,ta,te,ml,mr,ur,bn,gu,pa,or,as,sa,ne,ar,fr,es,de,it,pt,ru,zh-CN,ja,ko,id,tr,th,vi,sw",
          autoDisplay: false,
        },
        "google_translate_element"
      );
    };

    if (!document.getElementById("google-translate-script")) {
      const script = document.createElement("script");
      script.id = "google-translate-script";
      script.src =
        "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      document.body.appendChild(script);
    } else if (window.google && window.google.translate) {
      window.googleTranslateElementInit();
    }
  }, []);

  const changeLanguage = (languageCode) => {
    setSelectedLang(languageCode);
    localStorage.setItem("civix_language", languageCode);

    const interval = setInterval(() => {
      const googleSelect = document.querySelector(".goog-te-combo");

      if (googleSelect) {
        googleSelect.value = languageCode;
        googleSelect.dispatchEvent(new Event("change"));
        clearInterval(interval);
      }
    }, 500);

    setTimeout(() => clearInterval(interval), 5000);
  };

  return (
    <div className="language-selector">
      <label htmlFor="civix-language">🌐 Select Language</label>

      <select
        id="civix-language"
        value={selectedLang}
        onChange={(e) => changeLanguage(e.target.value)}
      >
        {languages.map((language) => (
          <option key={language.code} value={language.code}>
            {language.name}
          </option>
        ))}
      </select>

      <div id="google_translate_element" style={{ display: "none" }}></div>
    </div>
  );
}
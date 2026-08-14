import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

const resources = {
  en: {
    translation: {
      appName: "CivixAI 2030",
      tagline: "Citizen Problem Solver App",
      home: "Home",
      schemes: "Government Schemes",
      scholarships: "Scholarships",
      hospitals: "Hospitals",
      police: "Police Stations",
      fire: "Fire Stations",
      jobs: "Jobs",
      skills: "Skill Courses",
      legal: "Legal Help",
      emergency: "Emergency",
      weather: "Weather Alerts",
      complaints: "Report Issue",
      maps: "Nearby Places",
      selectLanguage: "Select Language",
      findNearby: "Find Nearby Places",
      enterCity: "Enter your city or area",
      search: "Search",
      callFamily: "Call Family",
      sendWhatsapp: "Send WhatsApp Alert",
      sendSms: "Send SMS Alert",
      saveContact: "Save Contact",
      yourName: "Your Name",
      phoneNumber: "Phone Number",
      liveLocation: "Live Location",
      complaintTitle: "Report Local Issue",
      complaintDesc: "Submit civic issues like road damage, water problems, garbage, electricity, and street lights.",
      aiGuidance: "AI Guidance",
      askCivix: "Ask CivixAI for help",
      submit: "Submit",
      loading: "Loading...",
      locationLoaded: "Your live location loaded successfully.",
      locationError: "Unable to get your live location."
    }
  },

  kn: {
    translation: {
      appName: "ಸಿವಿಕ್ಸ್AI 2030",
      tagline: "ನಾಗರಿಕ ಸಮಸ್ಯೆ ಪರಿಹಾರ ಅಪ್ಲಿಕೇಶನ್",
      home: "ಮುಖಪುಟ",
      schemes: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು",
      scholarships: "ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು",
      hospitals: "ಆಸ್ಪತ್ರೆಗಳು",
      police: "ಪೊಲೀಸ್ ಠಾಣೆಗಳು",
      fire: "ಅಗ್ನಿಶಾಮಕ ಕೇಂದ್ರಗಳು",
      jobs: "ಉದ್ಯೋಗಗಳು",
      skills: "ಕೌಶಲ್ಯ ಕೋರ್ಸ್‌ಗಳು",
      legal: "ಕಾನೂನು ಸಹಾಯ",
      emergency: "ತುರ್ತು ಸಹಾಯ",
      weather: "ಹವಾಮಾನ ಎಚ್ಚರಿಕೆಗಳು",
      complaints: "ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ",
      maps: "ಹತ್ತಿರದ ಸ್ಥಳಗಳು",
      selectLanguage: "ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ",
      findNearby: "ಹತ್ತಿರದ ಸ್ಥಳಗಳನ್ನು ಹುಡುಕಿ",
      enterCity: "ನಿಮ್ಮ ನಗರ ಅಥವಾ ಪ್ರದೇಶ ನಮೂದಿಸಿ",
      search: "ಹುಡುಕಿ",
      callFamily: "ಕುಟುಂಬಕ್ಕೆ ಕರೆ ಮಾಡಿ",
      sendWhatsapp: "ವಾಟ್ಸಾಪ್ ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸಿ",
      sendSms: "SMS ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸಿ",
      saveContact: "ಸಂಪರ್ಕ ಉಳಿಸಿ",
      yourName: "ನಿಮ್ಮ ಹೆಸರು",
      phoneNumber: "ಫೋನ್ ಸಂಖ್ಯೆ",
      liveLocation: "ಲೈವ್ ಸ್ಥಳ",
      complaintTitle: "ಸ್ಥಳೀಯ ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ",
      complaintDesc: "ರಸ್ತೆ ಹಾನಿ, ನೀರಿನ ಸಮಸ್ಯೆ, ಕಸ, ವಿದ್ಯುತ್ ಮತ್ತು ಬೀದಿ ದೀಪ ಸಮಸ್ಯೆಗಳನ್ನು ಸಲ್ಲಿಸಿ.",
      aiGuidance: "AI ಮಾರ್ಗದರ್ಶನ",
      askCivix: "ಸಹಾಯಕ್ಕಾಗಿ CivixAI ಅನ್ನು ಕೇಳಿ",
      submit: "ಸಲ್ಲಿಸಿ",
      loading: "ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
      locationLoaded: "ನಿಮ್ಮ ಲೈವ್ ಸ್ಥಳ ಯಶಸ್ವಿಯಾಗಿ ಲೋಡ್ ಆಗಿದೆ.",
      locationError: "ನಿಮ್ಮ ಲೈವ್ ಸ್ಥಳ ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ."
    }
  },

  hi: {
    translation: {
      appName: "CivixAI 2030",
      tagline: "नागरिक समस्या समाधान ऐप",
      home: "होम",
      schemes: "सरकारी योजनाएँ",
      scholarships: "छात्रवृत्तियाँ",
      hospitals: "अस्पताल",
      police: "पुलिस स्टेशन",
      fire: "फायर स्टेशन",
      jobs: "नौकरियाँ",
      skills: "कौशल कोर्स",
      legal: "कानूनी सहायता",
      emergency: "आपातकालीन सहायता",
      weather: "मौसम अलर्ट",
      complaints: "समस्या रिपोर्ट करें",
      maps: "नजदीकी स्थान",
      selectLanguage: "भाषा चुनें",
      findNearby: "नजदीकी स्थान खोजें",
      enterCity: "अपना शहर या क्षेत्र दर्ज करें",
      search: "खोजें",
      callFamily: "परिवार को कॉल करें",
      sendWhatsapp: "WhatsApp अलर्ट भेजें",
      sendSms: "SMS अलर्ट भेजें",
      saveContact: "संपर्क सेव करें",
      yourName: "आपका नाम",
      phoneNumber: "फोन नंबर",
      liveLocation: "लाइव लोकेशन",
      complaintTitle: "स्थानीय समस्या रिपोर्ट करें",
      complaintDesc: "सड़क खराबी, पानी की समस्या, कचरा, बिजली और स्ट्रीट लाइट जैसी समस्याएँ जमा करें।",
      aiGuidance: "AI मार्गदर्शन",
      askCivix: "मदद के लिए CivixAI से पूछें",
      submit: "सबमिट करें",
      loading: "लोड हो रहा है...",
      locationLoaded: "आपकी लाइव लोकेशन सफलतापूर्वक लोड हो गई।",
      locationError: "आपकी लाइव लोकेशन प्राप्त नहीं हो सकी।"
    }
  },

  te: {
    translation: {
      appName: "CivixAI 2030",
      tagline: "నాగరిక సమస్య సమాధాన యాప్",
      home: "హోమ్",
      schemes: "ప్రభుత్వ పథకాలు",
      scholarships: "వృత్తులు",
      hospitals: "ఆసపత్రులు",
      police: "పోలీస్ స్టేషన్లు",
      fire: "ఫায়ర్ స్టేషన్లు",
      jobs: "ఉద్యోగాలు",
      skills: "నైపుణ్య కోర్సులు",
      legal: "చట్ట సహాయం",
      emergency: "అత్యవసర సాయం",
      weather: "వాతావరణ హెచ్చరికలు",
      complaints: "సమస్య నివేదించండి",
      maps: "సమీప స్థానాలు",
      selectLanguage: "భాష ఎంచుకోండి",
      findNearby: "సమీప స్థానాలను కనుగొనండి",
      enterCity: "మీ నగరం లేదా ప్రాంతం ఎంటర్ చేయండి",
      search: "శోధించండి",
      callFamily: "కుటుంబానికి కాల్ చేయండి",
      sendWhatsapp: "WhatsApp హెచ్చరిక పంపండి",
      sendSms: "SMS హెచ్చరిక పంపండి",
      saveContact: "పరిచయం సేవ్ చేయండి",
      yourName: "మీ పేరు",
      phoneNumber: "ఫోన్ నంబర్",
      liveLocation: "లైవ్ లొకేషన్",
      complaintTitle: "స్థానిక సమస్య నివేదించండి",
      complaintDesc: "రోడ్డు నష్టం, నీటి సమస్యలు, చెత్త, విద్యుత్ మరియు రోడ్డు లైట్‌ల సమస్యలను సమర్పించండి.",
      aiGuidance: "AI మార్గదర్శన",
      askCivix: "సహాయం కోసం CivixAIని అడగండి",
      submit: "సమర్పించండి",
      loading: "లోడ్ చేస్తోంది...",
      locationLoaded: "మీ లైవ్ లొకేషన్ విజయవంతంగా లోడ్ చేయబడింది.",
      locationError: "మీ లైవ్ లొకేషన్ పొందలేకుండా ఉంది."
    }
  },

  ta: {
    translation: {
      appName: "CivixAI 2030",
      tagline: "குடிமக்கள் சிக்கல் தீர்க்கும் பயன்பாடு",
      home: "முகப்பு",
      schemes: "அரசாங்க திட்டங்கள்",
      scholarships: "छात्रवृत्तियाँ",
      hospitals: "மருத்துவமனைகள்",
      police: "போலீஸ் நிலையங்கள்",
      fire: "தீயணைப்பு நிலையங்கள்",
      jobs: "வேலைகள்",
      skills: "திறன் படிப்புகள்",
      legal: "சட்ட உதவி",
      emergency: "அவசர உதவி",
      weather: "வானிலை எச்சரிக்கைகள்",
      complaints: "பிரச்சினை குறிப்பிடவும்",
      maps: "அقرब இடங்கள்",
      selectLanguage: "மொழி தேர்ந்தெடுக்கவும்",
      findNearby: "அருகிலுள்ள இடங்களை கண்டுபிடிக்கவும்",
      enterCity: "உங்கள் நகரம் அல்லது பகுதியை உள்ளிடவும்",
      search: "தேடுக",
      callFamily: "குடும்பத்திற்கு அழைக்கவும்",
      sendWhatsapp: "WhatsApp எச்சரிக்கை அனுப்பவும்",
      sendSms: "SMS எச்சரிக்கை அனுப்பவும்",
      saveContact: "தொடர்பை சேமிக்கவும்",
      yourName: "உங்கள் பெயர்",
      phoneNumber: "தொலைபேசி எண்",
      liveLocation: "நேரலை இடம்",
      complaintTitle: "உள்ளூர் சிக்கல் குறிப்பிடவும்",
      complaintDesc: "சாலை சேதம், நீர் சமஸ்யைகள், குப்பை, மின்சாரம் மற்றும் தெரு விளக்குகளின் சிக்கல்களை சமர்ப்பிக்கவும்.",
      aiGuidance: "AI வழிகாட்டுதல்",
      askCivix: "உதவிக்கு CivixAIயை கேட்கவும்",
      submit: "சமர்ப்பிக்கவும்",
      loading: "ஏற்றுகிறது...",
      locationLoaded: "உங்கள் நேரலை இடம் வெற்றிகரமாக ஏற்றப்பட்டது.",
      locationError: "உங்கள் நேரலை இடம் பெற முடியவில்லை."
    }
  },

  mr: {
    translation: {
      appName: "CivixAI 2030",
      tagline: "नागरिक समस्या समाधान ऍप्लिकेशन",
      home: "मुख्यपृष्ठ",
      schemes: "सरकारी योजना",
      scholarships: "शिष्यवृत्ती",
      hospitals: "रुग्णालय",
      police: "पोलीस स्टेशन",
      fire: "अग्निशमन केंद्र",
      jobs: "नोकरी",
      skills: "कौशल्य अभ्यासक्रम",
      legal: "कायदेशीर मदत",
      emergency: "आपत्कालीन मदत",
      weather: "हवामान सতर्कता",
      complaints: "समस्या अहवाल करा",
      maps: "जवळचे ठिकाण",
      selectLanguage: "भाषा निवडा",
      findNearby: "जवळचे ठिकाण शोधा",
      enterCity: "आपले शहर किंवा क्षेत्र प्रविष्ट करा",
      search: "शोध",
      callFamily: "कुटुंबाला कॉल करा",
      sendWhatsapp: "व्हाट्सअँप सतर्कता पाठवा",
      sendSms: "SMS सतर्कता पाठवा",
      saveContact: "संपर्क जतन करा",
      yourName: "आपले नाव",
      phoneNumber: "फोन क्रमांक",
      liveLocation: "लाइव स्थान",
      complaintTitle: "स्थानिक समस्या अहवाल करा",
      complaintDesc: "रस्ता नुकसान, पाणी समस्या, कचरा, वीज आणि रस्त्याच्या दिवांशी संबंधित समस्या सादर करा.",
      aiGuidance: "AI मार्गदर्शन",
      askCivix: "मदतीसाठी CivixAI ला विचारा",
      submit: "सादर करा",
      loading: "लोड होत आहे...",
      locationLoaded: "आपले लाइव स्थान यशस्वीरित्या लोड झाले.",
      locationError: "आपले लाइव स्थान मिळू शकले नाही."
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,

    fallbackLng: "en",

    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"]
    },

    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
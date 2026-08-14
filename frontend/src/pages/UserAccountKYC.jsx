import { useEffect, useState, useCallback } from "react";
import { onAuthStateChanged, updateProfile } from "firebase/auth";
import { ref, set, get } from "firebase/database";
import { auth, database } from "../services/firebase";
import "../styles/UserAccountKYC.css";

const emptyProfile = {
  uid: "",
  fullName: "",
  email: "",
  phone: "",
  city: "",
  address: "",
  occupation: "",
  preferredLanguage: "English",
  accountType: "Citizen",
  createdBy: "EmailPassword",
  registeredAt: "",
  updatedAt: "",
};

export default function UserAccountKYC() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(emptyProfile);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const saveToLocalStorage = (profileData) => {
    localStorage.setItem("aidoryxLoggedInUser", JSON.stringify(profileData));
    localStorage.setItem("aidoryxUserProfile", JSON.stringify(profileData));
    localStorage.setItem("aidoryxRegistrationData", JSON.stringify(profileData));
  };

  const getLocalRegistrationData = () => {
    try {
      const keys = [
        "aidoryxRegistrationData",
        "aidoryxLoggedInUser",
        "aidoryxUserProfile",
        "registeredUser",
        "currentUser",
      ];

      for (const key of keys) {
        const value = localStorage.getItem(key);

        if (value) {
          const parsed = JSON.parse(value);

          if (parsed && typeof parsed === "object") {
            return parsed;
          }
        }
      }

      return {};
    } catch (error) {
      console.error("Local registration read error:", error);
      return {};
    }
  };

  const normalizeProfile = (currentUser, firebaseData = {}, localData = {}) => {
    return {
      uid: currentUser.uid,

      fullName:
        firebaseData.fullName ||
        firebaseData.name ||
        localData.fullName ||
        localData.name ||
        currentUser.displayName ||
        "Aidoryx User",

      email:
        firebaseData.email ||
        localData.email ||
        currentUser.email ||
        "",

      phone:
        firebaseData.phone ||
        firebaseData.mobile ||
        localData.phone ||
        localData.mobile ||
        "",

      city:
        firebaseData.city ||
        firebaseData.location ||
        localData.city ||
        localData.location ||
        "",

      address:
        firebaseData.address ||
        localData.address ||
        "",

      occupation:
        firebaseData.occupation ||
        localData.occupation ||
        "",

      preferredLanguage:
        firebaseData.preferredLanguage ||
        localData.preferredLanguage ||
        localData.language ||
        "English",

      accountType:
        firebaseData.accountType ||
        localData.accountType ||
        "Citizen",

      createdBy:
        firebaseData.createdBy ||
        localData.createdBy ||
        "EmailPassword",

      registeredAt:
        firebaseData.registeredAt ||
        localData.registeredAt ||
        new Date().toLocaleString(),

      updatedAt:
        firebaseData.updatedAt ||
        localData.updatedAt ||
        new Date().toLocaleString(),
    };
  };

  const syncProfileEverywhere = useCallback(async (currentUser, profileData) => {
    const cleanProfile = {
      ...emptyProfile,
      ...profileData,
      uid: currentUser.uid,
      email: currentUser.email || profileData.email || "",
      updatedAt: new Date().toLocaleString(),
    };

    await set(ref(database, `users/${currentUser.uid}`), {
      ...cleanProfile,

      profile: cleanProfile,

      summary: {
        uid: cleanProfile.uid,
        fullName: cleanProfile.fullName,
        email: cleanProfile.email,
        phone: cleanProfile.phone,
        city: cleanProfile.city,
        preferredLanguage: cleanProfile.preferredLanguage,
        accountType: cleanProfile.accountType,
        updatedAt: cleanProfile.updatedAt,
      },
    });

    await set(ref(database, `users/${currentUser.uid}/profile`), cleanProfile);

    await set(ref(database, `users/${currentUser.uid}/summary`), {
      uid: cleanProfile.uid,
      fullName: cleanProfile.fullName,
      email: cleanProfile.email,
      phone: cleanProfile.phone,
      city: cleanProfile.city,
      preferredLanguage: cleanProfile.preferredLanguage,
      accountType: cleanProfile.accountType,
      updatedAt: cleanProfile.updatedAt,
    });

    saveToLocalStorage(cleanProfile);

    return cleanProfile;
  }, []);

  const loadUserData = useCallback(
    async (currentUser) => {
      try {
        setLoadingProfile(true);
        setMessage("");

        const localData = getLocalRegistrationData();

        const userRef = ref(database, `users/${currentUser.uid}`);
        const userSnap = await get(userRef);

        const profileRef = ref(database, `users/${currentUser.uid}/profile`);
        const profileSnap = await get(profileRef);

        let firebaseData = {};

        if (profileSnap.exists()) {
          firebaseData = profileSnap.val();
        } else if (userSnap.exists()) {
          firebaseData = userSnap.val();
        }

        const finalProfile = normalizeProfile(
          currentUser,
          firebaseData,
          localData
        );

        const savedProfile = await syncProfileEverywhere(
          currentUser,
          finalProfile
        );

        setProfile(savedProfile);
      } catch (error) {
        console.error("Profile loading error:", error);
        setMessage(
          "Firebase profile loading failed. Check database rules and firebase config."
        );
      } finally {
        setLoadingProfile(false);
      }
    },
    [syncProfileEverywhere]
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        await loadUserData(currentUser);
      } else {
        setLoadingProfile(false);
      }
    });

    return () => unsubscribe();
  }, [loadUserData]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const saveProfile = async (e) => {
    e.preventDefault();

    if (!user) {
      setMessage("Please login first.");
      return;
    }

    if (!profile.fullName.trim()) {
      setMessage("Full name is required.");
      return;
    }

    if (!profile.phone.trim()) {
      setMessage("Phone number is required.");
      return;
    }

    if (!profile.city.trim()) {
      setMessage("City or location is required.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      await updateProfile(user, {
        displayName: profile.fullName.trim(),
      });

      const updatedProfile = {
        ...profile,
        uid: user.uid,
        fullName: profile.fullName.trim(),
        email: user.email || profile.email || "",
        phone: profile.phone.trim(),
        city: profile.city.trim(),
        address: profile.address || "",
        occupation: profile.occupation || "",
        preferredLanguage: profile.preferredLanguage || "English",
        accountType: profile.accountType || "Citizen",
        updatedAt: new Date().toLocaleString(),
      };

      const savedProfile = await syncProfileEverywhere(user, updatedProfile);

      setProfile(savedProfile);

      setMessage("Profile saved successfully.");
    } catch (error) {
      console.error("Profile save error:", error);
      setMessage(
        "Failed to save profile. Check internet connection."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loadingProfile) {
    return (
      <div className="account-page">
        <div className="account-container">
          <div className="section-card">
            <h2>User Account</h2>
            <p>Loading registration data ...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="account-page">
        <div className="account-container">
          <div className="section-card">
            <h2>User Account</h2>
            <p>Please login first to view your profile details.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
  <div className="account-page">
    <div className="account-container">
      <div className="top-profile-card">
        <div>
          <h1>User Account</h1>
          <p>
            Registration details are connected with your Aidoryx user account.
          </p>
        </div>

        <div className="user-chip">
          <span>
            {profile.fullName
              ? profile.fullName.charAt(0).toUpperCase()
              : "U"}
          </span>

          <div>
            <strong>{profile.fullName || user.displayName || "Citizen"}</strong>
            <p>{profile.email || user.email}</p>
          </div>
        </div>
      </div>

      {message && <div className="message-box">{message}</div>}

      <div className="user-data-center-wrapper">
        <section className="section-card user-data-card">
          <h2>User Data</h2>

          <p className="section-subtitle">
            This data is loaded from registration and saved into your user account.
          </p>

          <form onSubmit={saveProfile}>
            <div className="two-col">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  value={profile.fullName || ""}
                  onChange={handleProfileChange}
                  placeholder="Enter full name"
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={profile.email || user.email || ""}
                  disabled
                  placeholder="Email"
                />
              </div>

              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={profile.phone || ""}
                  onChange={handleProfileChange}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="form-group">
                <label>City / Location *</label>
                <input
                  type="text"
                  name="city"
                  value={profile.city || ""}
                  onChange={handleProfileChange}
                  placeholder="Enter city or area"
                />
              </div>

              <div className="form-group">
                <label>Occupation</label>
                <input
                  type="text"
                  name="occupation"
                  value={profile.occupation || ""}
                  onChange={handleProfileChange}
                  placeholder="Student, Farmer, Worker..."
                />
              </div>

              <div className="form-group">
                <label>Preferred Language</label>
                <select
                  name="preferredLanguage"
                  value={profile.preferredLanguage || "English"}
                  onChange={handleProfileChange}
                >
                  <option value="English">English</option>
                  <option value="Kannada">Kannada</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Marathi">Marathi</option>
                  <option value="Telugu">Telugu</option>
                  <option value="Tamil">Tamil</option>
                  <option value="Malayalam">Malayalam</option>
                  <option value="Urdu">Urdu</option>
                  <option value="Bengali">Bengali</option>
                  <option value="Gujarati">Gujarati</option>
                  <option value="Punjabi">Punjabi</option>
                  <option value="Odia">Odia</option>
                  <option value="Assamese">Assamese</option>
                  <option value="Sanskrit">Sanskrit</option>
                  <option value="French">French</option>
                  <option value="Spanish">Spanish</option>
                  <option value="German">German</option>
                  <option value="Arabic">Arabic</option>
                </select>
              </div>

              <div className="form-group">
                <label>Account Type</label>
                <input
                  type="text"
                  name="accountType"
                  value={profile.accountType || "Citizen"}
                  onChange={handleProfileChange}
                  placeholder="Citizen"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Address</label>
              <textarea
                name="address"
                value={profile.address || ""}
                onChange={handleProfileChange}
                placeholder="Enter address or landmark"
                rows="4"
              ></textarea>
            </div>

            <button type="submit" className="main-btn" disabled={loading}>
              {loading ? "Saving..." : "Save User Data"}
            </button>
          </form>
        </section>
      </div>
    </div>
  </div>
);
}
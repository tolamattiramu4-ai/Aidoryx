// src/pages/Login.jsx

import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  updateProfile,
} from "firebase/auth";
import { auth, googleProvider } from "../services/firebase";

function Login({ onLoginSuccess }) {
  const [mode, setMode] = useState("login");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState("English");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const saveUserData = (profile) => {
    localStorage.setItem("aidoryxLoggedInUser", JSON.stringify(profile));
    localStorage.setItem("aidoryxUserProfile", JSON.stringify(profile));
    localStorage.setItem(
      `aidoryxUserProfile_${profile.uid}`,
      JSON.stringify(profile)
    );
  };

  const getFirebaseErrorMessage = (code) => {
    if (code === "auth/email-already-in-use") {
      return "This email is already registered. Please login.";
    }

    if (code === "auth/invalid-email") {
      return "Please enter a valid email address.";
    }

    if (code === "auth/weak-password") {
      return "Password is too weak. Use at least 6 characters.";
    }

    if (
      code === "auth/invalid-credential" ||
      code === "auth/wrong-password" ||
      code === "auth/user-not-found"
    ) {
      return "Invalid email or password.";
    }

    if (code === "auth/missing-email") {
      return "Please enter your email address.";
    }

    if (code === "auth/too-many-requests") {
      return "Too many attempts. Please try again later.";
    }

    if (code === "auth/popup-closed-by-user") {
      return "Google login popup was closed.";
    }

    return "Something went wrong. Please try again.";
  };

  const handleEmailAuth = async () => {
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!password.trim()) {
      setError("Please enter your password.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (mode === "register") {
      if (!fullName.trim()) {
        setError("Please enter your full name.");
        return;
      }

      if (!phone.trim()) {
        setError("Please enter your phone number.");
        return;
      }

      if (!city.trim()) {
        setError("Please enter your city or location.");
        return;
      }

      if (!preferredLanguage.trim()) {
        setError("Please select your preferred language.");
        return;
      }
    }

    try {
      setLoading(true);

      if (mode === "register") {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

        await updateProfile(userCredential.user, {
          displayName: fullName.trim(),
        });

        const registeredUserData = {
          uid: userCredential.user.uid,
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          city: city.trim(),
          preferredLanguage,
          accountType: "Citizen",
          registeredAt: new Date().toLocaleString(),
        };

        saveUserData(registeredUserData);

        alert("Registration successful. User Account and KYC updated.");
        onLoginSuccess();
      } else {
        const userCredential = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

        const savedProfile =
          JSON.parse(
            localStorage.getItem(
              `aidoryxUserProfile_${userCredential.user.uid}`
            )
          ) || JSON.parse(localStorage.getItem("aidoryxUserProfile"));

        const loginUserData = savedProfile || {
          uid: userCredential.user.uid,
          fullName: userCredential.user.displayName || "Aidoryx User",
          email: userCredential.user.email,
          phone: "",
          city: "",
          preferredLanguage: "English",
          accountType: "Citizen",
          registeredAt: "",
        };

        saveUserData(loginUserData);

        alert("Login successful.");
        onLoginSuccess();
      }
    } catch (err) {
      console.error("Email authentication error:", err);
      setError(getFirebaseErrorMessage(err.code));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError("");

    if (mode !== "login") {
      return;
    }

    if (!email.trim()) {
      setError("Please enter your registered email first.");
      return;
    }

    try {
      setLoading(true);

      await sendPasswordResetEmail(auth, email.trim());

      alert("Password reset email sent. Please check your inbox.");
    } catch (err) {
      console.error("Forgot password error:", err);

      if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (err.code === "auth/user-not-found") {
        setError("No account found with this email.");
      } else if (err.code === "auth/missing-email") {
        setError("Please enter your registered email first.");
      } else if (err.code === "auth/too-many-requests") {
        setError("Too many attempts. Please try again later.");
      } else {
        setError(err.message || "Failed to send password reset email.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError("");

      const userCredential = await signInWithPopup(auth, googleProvider);

      const googleUserData = {
        uid: userCredential.user.uid,
        fullName: userCredential.user.displayName || "Aidoryx User",
        email: userCredential.user.email,
        phone: "",
        city: "",
        preferredLanguage: "English",
        accountType: "Citizen",
        registeredAt: new Date().toLocaleString(),
      };

      saveUserData(googleUserData);

      alert("Google login successful.");
      onLoginSuccess();
    } catch (err) {
      console.error("Google login error:", err);
      setError(getFirebaseErrorMessage(err.code));
    } finally {
      setLoading(false);
    }
  };

  const switchToLogin = () => {
    setMode("login");
    setError("");
    setPassword("");
  };

  const switchToRegister = () => {
    setMode("register");
    setError("");
    setPassword("");
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logoWrapper}>
          <img
            src="/aidoryx-logo.png"
            alt="Aidoryx Logo"
            style={styles.logoImage}
          />
        </div>

        <h1 style={styles.title}>Welcome to Aidoryx</h1>

        <p style={styles.subtitle}>
          Login or register to access your Aidoryx assistance dashboard.
        </p>

        <div style={styles.switchBox}>
          <button
            type="button"
            style={mode === "login" ? styles.activeSwitch : styles.switchBtn}
            onClick={switchToLogin}
            disabled={loading}
          >
            Login
          </button>

          <button
            type="button"
            style={mode === "register" ? styles.activeSwitch : styles.switchBtn}
            onClick={switchToRegister}
            disabled={loading}
          >
            Register
          </button>
        </div>

        {mode === "register" && (
          <>
            <input
              style={styles.input}
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={loading}
            />

            <input
              style={styles.input}
              type="tel"
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={loading}
            />

            <input
              style={styles.input}
              type="text"
              placeholder="City / Location"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              disabled={loading}
            />

            <select
              style={styles.input}
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value)}
              disabled={loading}
            >
              <option value="English">English</option>
              <option value="Kannada">Kannada</option>
              <option value="Hindi">Hindi</option>
              <option value="Telugu">Telugu</option>
              <option value="Tamil">Tamil</option>
              <option value="Malayalam">Malayalam</option>
              <option value="Marathi">Marathi</option>
              <option value="Urdu">Urdu</option>
            </select>
          </>
        )}

        <input
          style={styles.input}
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
        />

        <input
          style={styles.input}
          type="password"
          placeholder="Password minimum 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
        />

        {mode === "login" && (
          <button
            type="button"
            style={styles.forgotPasswordBtn}
            onClick={handleForgotPassword}
            disabled={loading}
          >
            Forgot Password?
          </button>
        )}

        {error && <div style={styles.error}>{error}</div>}

        <button
          type="button"
          style={loading ? styles.disabledPrimaryBtn : styles.primaryBtn}
          onClick={handleEmailAuth}
          disabled={loading}
        >
          {loading
            ? "Please wait..."
            : mode === "register"
            ? "Create Account"
            : "Login"}
        </button>

        <div style={styles.divider}>
          <span style={styles.dividerLine}></span>
          <p style={styles.dividerText}>or</p>
          <span style={styles.dividerLine}></span>
        </div>

        <button
          type="button"
          style={loading ? styles.disabledGoogleBtn : styles.googleBtn}
          onClick={handleGoogleLogin}
          disabled={loading}
        >
          Continue with Google
        </button>

        {mode === "login" && (
          <p style={styles.helperText}>
            Enter your registered email before clicking Forgot Password.
          </p>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background:
      "radial-gradient(circle at top left, rgba(59,130,246,0.35), transparent 32%), linear-gradient(135deg, #020617 0%, #0f172a 45%, #2563eb 100%)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
  },

  card: {
    width: "100%",
    maxWidth: "460px",
    background: "rgba(255, 255, 255, 0.96)",
    borderRadius: "28px",
    padding: "34px",
    boxShadow: "0 30px 80px rgba(0,0,0,0.35)",
    border: "1px solid rgba(255,255,255,0.45)",
    textAlign: "center",
  },

  logoWrapper: {
    width: "118px",
    height: "118px",
    borderRadius: "30px",
    background: "linear-gradient(135deg, #ffffff, #dbeafe)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    margin: "0 auto 18px auto",
    padding: "10px",
    boxShadow:
      "0 18px 42px rgba(37, 99, 235, 0.38), 0 0 0 5px rgba(59, 130, 246, 0.16)",
  },

  logoImage: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
    borderRadius: "22px",
  },

  title: {
    margin: 0,
    color: "#0f172a",
    fontSize: "34px",
    fontWeight: "900",
    letterSpacing: "-0.7px",
  },

  subtitle: {
    color: "#475569",
    lineHeight: 1.5,
    marginTop: "8px",
    marginBottom: "24px",
    fontSize: "15.5px",
    fontWeight: "600",
  },

  switchBox: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    background: "#eef2ff",
    borderRadius: "16px",
    padding: "6px",
    marginBottom: "18px",
  },

  switchBtn: {
    border: "none",
    background: "transparent",
    padding: "12px",
    borderRadius: "13px",
    fontWeight: "900",
    cursor: "pointer",
    color: "#334155",
  },

  activeSwitch: {
    border: "none",
    background: "linear-gradient(135deg, #1d4ed8, #2563eb)",
    color: "white",
    padding: "12px",
    borderRadius: "13px",
    fontWeight: "900",
    cursor: "pointer",
    boxShadow: "0 8px 20px rgba(37, 99, 235, 0.35)",
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "15px",
    borderRadius: "15px",
    border: "1px solid #cbd5e1",
    fontSize: "15px",
    marginBottom: "12px",
    outline: "none",
    background: "#f8fafc",
    color: "#0f172a",
    fontWeight: "700",
  },

  forgotPasswordBtn: {
    border: "none",
    background: "transparent",
    color: "#2563eb",
    fontSize: "14.5px",
    fontWeight: "900",
    cursor: "pointer",
    marginBottom: "12px",
    display: "block",
    marginLeft: "auto",
    textDecoration: "underline",
  },

  error: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "12px",
    borderRadius: "12px",
    marginBottom: "12px",
    fontWeight: "800",
    textAlign: "left",
  },

  primaryBtn: {
    width: "100%",
    border: "none",
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    color: "white",
    padding: "15px",
    borderRadius: "15px",
    fontSize: "16px",
    fontWeight: "900",
    cursor: "pointer",
    boxShadow: "0 12px 28px rgba(37, 99, 235, 0.35)",
  },

  disabledPrimaryBtn: {
    width: "100%",
    border: "none",
    background: "linear-gradient(135deg, #94a3b8, #64748b)",
    color: "white",
    padding: "15px",
    borderRadius: "15px",
    fontSize: "16px",
    fontWeight: "900",
    cursor: "not-allowed",
    boxShadow: "none",
  },

  divider: {
    display: "grid",
    gridTemplateColumns: "1fr auto 1fr",
    alignItems: "center",
    gap: "12px",
    color: "#64748b",
    margin: "20px 0",
  },

  dividerLine: {
    height: "1px",
    background: "#cbd5e1",
  },

  dividerText: {
    margin: 0,
    fontWeight: "800",
  },

  googleBtn: {
    width: "100%",
    border: "1px solid #cbd5e1",
    background: "#ffffff",
    color: "#111827",
    padding: "15px",
    borderRadius: "15px",
    fontSize: "16px",
    fontWeight: "900",
    cursor: "pointer",
    boxShadow: "0 8px 20px rgba(15, 23, 42, 0.08)",
  },

  disabledGoogleBtn: {
    width: "100%",
    border: "1px solid #cbd5e1",
    background: "#f1f5f9",
    color: "#64748b",
    padding: "15px",
    borderRadius: "15px",
    fontSize: "16px",
    fontWeight: "900",
    cursor: "not-allowed",
    boxShadow: "none",
  },

  helperText: {
    marginTop: "14px",
    marginBottom: 0,
    fontSize: "13px",
    fontWeight: "700",
    color: "#64748b",
  },
};

export default Login;
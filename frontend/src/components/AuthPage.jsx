// src/pages/Login.jsx

import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  signInWithPopup,
} from "firebase/auth";
import { ref, set, get, child, update } from "firebase/database";
import { auth, database, googleProvider } from "../services/firebase";

function AuthPage({ onLoginSuccess }) {
  const [mode, setMode] = useState("login");

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [showGoogleExtraForm, setShowGoogleExtraForm] = useState(false);
  const [pendingGoogleUser, setPendingGoogleUser] = useState(null);
  const [googleLocation, setGoogleLocation] = useState("");
  const [googleRole, setGoogleRole] = useState("");

  const updateForm = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const getFirebaseErrorMessage = (error) => {
    if (error.code === "auth/email-already-in-use") {
      return "Email is already registered. Please login.";
    }

    if (error.code === "auth/invalid-email") {
      return "Invalid email address.";
    }

    if (error.code === "auth/weak-password") {
      return "Password is too weak. Use at least 6 characters.";
    }

    if (error.code === "auth/invalid-credential") {
      return "Invalid email or password.";
    }

    if (error.code === "auth/user-not-found") {
      return "User not found. Please register first.";
    }

    if (error.code === "auth/wrong-password") {
      return "Incorrect password.";
    }

    if (error.code === "auth/too-many-requests") {
      return "Too many attempts. Please try again later.";
    }

    if (error.code === "auth/popup-closed-by-user") {
      return "Google popup was closed.";
    }

    return error.message || "Something went wrong. Please try again.";
  };

  const registerUser = async (e) => {
    e.preventDefault();
    setMessage("");

    const email = form.email.toLowerCase().trim();

    if (!form.name.trim()) {
      setMessage("Please enter your full name.");
      return;
    }

    if (!form.phone.trim()) {
      setMessage("Please enter your phone number.");
      return;
    }

    if (!email) {
      setMessage("Please enter your email address.");
      return;
    }

    if (!form.password.trim()) {
      setMessage("Please enter your password.");
      return;
    }

    if (form.password.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        form.password
      );

      const user = userCredential.user;

      await set(ref(database, `users/${user.uid}`), {
        uid: user.uid,
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: email,
        emailVerified: false,
        loginProvider: "email-password",
        createdAt: new Date().toISOString(),
      });

      await sendEmailVerification(user);

      await signOut(auth);

      setMessage(
        "Registration successful. Verification link sent. Please check Inbox and Spam folder, verify your email, then login."
      );

      setForm({
        name: "",
        phone: "",
        email: "",
        password: "",
      });

      setMode("login");
    } catch (error) {
      console.error("Registration error:", error);
      setMessage(getFirebaseErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const loginUser = async (e) => {
    e.preventDefault();
    setMessage("");

    const email = form.email.toLowerCase().trim();

    if (!email) {
      setMessage("Please enter your email address.");
      return;
    }

    if (!form.password.trim()) {
      setMessage("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        form.password
      );

      const user = userCredential.user;

      await user.reload();

      if (!user.emailVerified) {
        await sendEmailVerification(user);
        await signOut(auth);

        setMessage(
          "Your email is not verified. We sent a new verification link. Please verify your email first, then login."
        );

        return;
      }

      const userRef = ref(database, `users/${user.uid}`);
      const snapshot = await get(userRef);

      if (snapshot.exists()) {
        await update(userRef, {
          emailVerified: true,
          lastLoginAt: new Date().toISOString(),
        });
      } else {
        await set(userRef, {
          uid: user.uid,
          name: user.displayName || "",
          phone: "",
          email: user.email,
          emailVerified: true,
          loginProvider: "email-password",
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
        });
      }

      const token = await user.getIdToken(true);
      localStorage.setItem("aidoryx_jwt_token", token);

      setMessage("Login successful.");
      onLoginSuccess(user);
    } catch (error) {
      console.error("Login error:", error);
      setMessage(getFirebaseErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const forgotPassword = async () => {
    setMessage("");

    const email = form.email.toLowerCase().trim();

    if (!email) {
      setMessage("Please enter your registered email address first.");
      return;
    }

    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, email);

      setMessage(
        "Password reset email sent successfully. Please check your Inbox, Spam, Promotions, and Updates folder."
      );
    } catch (error) {
      console.error("Forgot password error:", error);

      if (error.code === "auth/invalid-email") {
        setMessage("Please enter a valid email address.");
      } else if (error.code === "auth/user-not-found") {
        setMessage("No account found with this email. Please register first.");
      } else if (error.code === "auth/too-many-requests") {
        setMessage("Too many password reset attempts. Please try again later.");
      } else {
        setMessage(error.message || "Failed to send password reset email.");
      }
    } finally {
      setLoading(false);
    }
  };

  const resendVerificationLink = async (e) => {
    e.preventDefault();
    setMessage("");

    const email = form.email.toLowerCase().trim();

    if (!email) {
      setMessage("Please enter your registered email address.");
      return;
    }

    if (!form.password.trim()) {
      setMessage("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        form.password
      );

      const user = userCredential.user;

      await user.reload();

      if (user.emailVerified) {
        setMessage("Your email is already verified. You can now login.");
        await signOut(auth);
        return;
      }

      await sendEmailVerification(user);
      await signOut(auth);

      setMessage(
        "Verification link sent again. Please check Inbox, Spam, Promotions, and Updates folder."
      );
    } catch (error) {
      console.error("Resend verification error:", error);
      setMessage(getFirebaseErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = async () => {
    setMessage("");
    setLoading(true);

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const googleUser = result.user;

      const snapshot = await get(child(ref(database), "users/" + googleUser.uid));

      if (snapshot.exists()) {
        setMessage("This Google account is already registered. Please login.");
        await signOut(auth);
        return;
      }

      setPendingGoogleUser(googleUser);
      setShowGoogleExtraForm(true);
      setMessage("Google account selected. Complete your registration below.");
    } catch (error) {
      console.error("Google registration error:", error);
      setMessage(getFirebaseErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const completeGoogleRegistration = async () => {
    setMessage("");

    try {
      if (!pendingGoogleUser) {
        setMessage("Please continue with Google first.");
        return;
      }

      if (!googleRole.trim()) {
        setMessage("Please select your role.");
        return;
      }

      if (!googleLocation.trim()) {
        setMessage("Please enter your location.");
        return;
      }

      setLoading(true);

      const userRef = ref(database, "users/" + pendingGoogleUser.uid);

      await update(userRef, {
        uid: pendingGoogleUser.uid,
        name: pendingGoogleUser.displayName || "",
        email: pendingGoogleUser.email || "",
        phone: pendingGoogleUser.phoneNumber || "",
        photoURL: pendingGoogleUser.photoURL || "",
        location: googleLocation.trim(),
        role: googleRole.trim(),
        loginProvider: "google",
        emailVerified: pendingGoogleUser.emailVerified,
        createdAt: new Date().toISOString(),
      });

      const token = await pendingGoogleUser.getIdToken(true);
      localStorage.setItem("aidoryx_jwt_token", token);

      const completedUser = pendingGoogleUser;

      setPendingGoogleUser(null);
      setShowGoogleExtraForm(false);
      setGoogleLocation("");
      setGoogleRole("");

      setMessage("Google registration completed successfully.");
      onLoginSuccess(completedUser);
    } catch (error) {
      console.error("Complete Google registration error:", error);
      setMessage(error.message || "Failed to complete Google registration.");
    } finally {
      setLoading(false);
    }
  };

  const switchToLogin = () => {
    setMode("login");
    setMessage("");
    setShowGoogleExtraForm(false);
  };

  const switchToRegister = () => {
    setMode("register");
    setMessage("");
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Aidoryx</h1>
        <p>AI-Based Citizen Assistance System</p>

        <div className="auth-switch">
          <button
            type="button"
            className={mode === "login" ? "active-auth-btn" : ""}
            onClick={switchToLogin}
            disabled={loading}
          >
            Login
          </button>

          <button
            type="button"
            className={mode === "register" ? "active-auth-btn" : ""}
            onClick={switchToRegister}
            disabled={loading}
          >
            Register
          </button>
        </div>

        {mode === "register" ? (
          <form onSubmit={registerUser}>
            <input
              type="text"
              name="name"
              placeholder="Full name"
              value={form.name}
              onChange={updateForm}
              required
            />

            <input
              type="tel"
              name="phone"
              placeholder="Phone number"
              value={form.phone}
              onChange={updateForm}
              required
            />

            <input
              type="email"
              name="email"
              placeholder="Email address"
              value={form.email}
              onChange={updateForm}
              required
            />

            <input
              type="password"
              name="password"
              placeholder="Password minimum 6 characters"
              value={form.password}
              onChange={updateForm}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Creating Account..." : "Register & Send Verification Link"}
            </button>

            <button
              type="button"
              className="google-register-btn"
              onClick={handleGoogleRegister}
              disabled={loading}
            >
              Register with Google
            </button>

            {showGoogleExtraForm && (
              <div className="google-extra-form">
                <h3>Complete Google Registration</h3>

                <p>
                  Please select your role and enter your location to complete
                  your Aidoryx account.
                </p>

                <select
                  value={googleRole}
                  onChange={(e) => setGoogleRole(e.target.value)}
                  className="auth-input"
                  disabled={loading}
                >
                  <option value="">Select Role</option>
                  <option value="Citizen">Citizen</option>
                  <option value="Student">Student</option>
                  <option value="Worker">Worker</option>
                  <option value="Business Owner">Business Owner</option>
                  <option value="Senior Citizen">Senior Citizen</option>
                  <option value="Government Officer">Government Officer</option>
                  <option value="Other">Other</option>
                </select>

                <input
                  type="text"
                  value={googleLocation}
                  onChange={(e) => setGoogleLocation(e.target.value)}
                  placeholder="Enter your location, example: Bengaluru"
                  className="auth-input"
                  disabled={loading}
                />

                <button
                  type="button"
                  className="complete-google-btn"
                  onClick={completeGoogleRegistration}
                  disabled={loading}
                >
                  {loading ? "Saving..." : "Complete Registration"}
                </button>
              </div>
            )}
          </form>
        ) : (
          <>
            <form onSubmit={loginUser}>
              <input
                type="email"
                name="email"
                placeholder="Email address"
                value={form.email}
                onChange={updateForm}
                required
              />

              <input
                type="password"
                name="password"
                placeholder="Password"
                value={form.password}
                onChange={updateForm}
                required
              />

              <button type="submit" disabled={loading}>
                {loading ? "Checking..." : "Login"}
              </button>
            </form>

            <button
              type="button"
              className="forgot-password-btn"
              onClick={forgotPassword}
              disabled={loading}
            >
              Forgot Password?
            </button>

            <button
              type="button"
              className="resend-btn"
              onClick={resendVerificationLink}
              disabled={loading}
            >
              {loading ? "Sending..." : "Resend Verification Link"}
            </button>
          </>
        )}

        {message && <div className="auth-message">{message}</div>}
      </div>
    </div>
  );
}

export default AuthPage;
import { useState } from "react";
import { registerUser, loginUser, getProtectedData } from "../services/api";

function JwtAuth() {
  const [mode, setMode] = useState("login");

  const [name, setName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [user, setUser] = useState(null);
  const [jwtToken, setJwtToken] = useState("");
  const [protectedOutput, setProtectedOutput] = useState("");

  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!name || !registerEmail || !registerPassword || !phone || !city) {
      alert("Please fill all registration fields.");
      return;
    }

    try {
      setLoading(true);

      const data = await registerUser({
        name,
        email: registerEmail,
        password: registerPassword,
        phone,
        city
      });

      alert(data.message);

      setName("");
      setRegisterEmail("");
      setRegisterPassword("");
      setPhone("");
      setCity("");

      setMode("login");
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!loginEmail || !loginPassword) {
      alert("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      const data = await loginUser(loginEmail, loginPassword);

      localStorage.setItem("aidoryx_jwt_token", data.token);

      setUser(data.user);
      setJwtToken(data.token);

      alert("Login successful. JWT token generated.");
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const testProtectedRoute = async () => {
    try {
      const data = await getProtectedData();
      setProtectedOutput(JSON.stringify(data, null, 2));
      alert("JWT verified successfully.");
    } catch (error) {
      alert(error.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("aidoryx_jwt_token");
    setUser(null);
    setJwtToken("");
    setProtectedOutput("");
  };

  if (user) {
    return (
      <div className="jwt-card">
        <h1>Aidoryx Dashboard</h1>

        <div className="jwt-user-box">
          <h2>Welcome, {user.name}</h2>
          <p>Email: {user.email}</p>
          <p>Phone: {user.phone}</p>
          <p>City: {user.city}</p>
          <p>Status: {user.emailVerified ? "Email Verified" : "Not Verified"}</p>
        </div>

        <div className="jwt-actions">
          <button onClick={testProtectedRoute}>Test JWT Security</button>
          <button onClick={handleLogout} className="danger-btn">
            Logout
          </button>
        </div>

        <h3>JWT Token Output</h3>
        <textarea value={jwtToken} readOnly rows="7" />

        <h3>Protected Route Output</h3>
        <pre>{protectedOutput}</pre>
      </div>
    );
  }

  return (
    <div className="jwt-card">
      <h1>Aidoryx JWT Security</h1>
      <p>Register first, verify email, then login with JWT.</p>

      <div className="jwt-tabs">
        <button
          type="button"
          className={mode === "login" ? "active-jwt-tab" : ""}
          onClick={() => setMode("login")}
        >
          Login
        </button>

        <button
          type="button"
          className={mode === "register" ? "active-jwt-tab" : ""}
          onClick={() => setMode("register")}
        >
          Register
        </button>
      </div>

      {mode === "login" && (
        <form onSubmit={handleLogin} className="jwt-form">
          <h2>Login</h2>

          <input
            type="email"
            placeholder="Enter verified email"
            value={loginEmail}
            onChange={(e) => setLoginEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Enter password"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login and Generate JWT"}
          </button>
        </form>
      )}

      {mode === "register" && (
        <form onSubmit={handleRegister} className="jwt-form">
          <h2>Register</h2>

          <input
            type="text"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            type="email"
            placeholder="Email address"
            value={registerEmail}
            onChange={(e) => setRegisterEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={registerPassword}
            onChange={(e) => setRegisterPassword(e.target.value)}
          />

          <input
            type="tel"
            placeholder="Phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <input
            type="text"
            placeholder="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Registering..." : "Register and Send Verification Link"}
          </button>
        </form>
      )}
    </div>
  );
}

export default JwtAuth;
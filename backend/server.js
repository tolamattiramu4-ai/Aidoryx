const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const nodemailer = require("nodemailer");
const fs = require("fs-extra");
const path = require("path");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";
const FRONTEND_URL = process.env.FRONTEND_URL;
const BACKEND_URL = process.env.BACKEND_URL;

const USERS_FILE = path.join(__dirname, "users.json");

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is missing in .env file");
}

async function readUsers() {
  const exists = await fs.pathExists(USERS_FILE);

  if (!exists) {
    await fs.writeJson(USERS_FILE, []);
  }

  return await fs.readJson(USERS_FILE);
}

async function writeUsers(users) {
  await fs.writeJson(USERS_FILE, users, { spaces: 2 });
}

function generateUserId() {
  return "user_" + Date.now();
}

function generateEmailVerificationToken(user) {
  const payload = {
    uid: user.id,
    email: user.email,
    purpose: "email_verification"
  };

  return jwt.sign(payload, JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: "1h"
  });
}

function generateLoginToken(user) {
  const payload = {
    uid: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    city: user.city,
    emailVerified: user.emailVerified,
    role: "user"
  };

  return jwt.sign(payload, JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: JWT_EXPIRES_IN
  });
}

async function sendVerificationEmail(user) {
  const verificationToken = generateEmailVerificationToken(user);

  const verificationLink = `${BACKEND_URL}/api/verify-email?token=${verificationToken}`;

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  await transporter.sendMail({
    from: `"Aidoryx Security" <${process.env.EMAIL_USER}>`,
    to: user.email,
    subject: "Verify your Aidoryx account",
    html: `
      <div style="font-family: Arial, sans-serif; padding: 25px;">
        <h2>Verify your Aidoryx account</h2>

        <p>Hello ${user.name},</p>

        <p>You registered for Aidoryx. Please verify your email before login.</p>

        <a href="${verificationLink}"
           style="
             display: inline-block;
             padding: 12px 20px;
             background: #2563eb;
             color: white;
             text-decoration: none;
             border-radius: 8px;
             font-weight: bold;
           ">
          Verify Email
        </a>

        <p>This link will expire in 1 hour.</p>

        <p>If you did not create this account, ignore this email.</p>
      </div>
    `
  });
}

function verifyLoginToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "No token provided"
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Invalid token format"
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: ["HS256"]
    });

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Token invalid or expired"
    });
  }
}

app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password, phone, city } = req.body;

    if (!name || !email || !password || !phone || !city) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters"
      });
    }

    const users = await readUsers();

    const existingUser = users.find(
      (user) => user.email.toLowerCase() === email.toLowerCase()
    );

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      id: generateUserId(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      phone: phone.trim(),
      city: city.trim(),
      emailVerified: false,
      createdAt: Date.now(),
      verifiedAt: null
    };

    users.push(newUser);
    await writeUsers(users);

    try {
      await sendVerificationEmail(newUser);
    } catch (emailError) {
      console.error("Verification email error:", emailError);

      return res.status(201).json({
        success: true,
        message:
          "Registration saved, but verification email failed to send. Check Gmail App Password."
      });
    }

    return res.status(201).json({
      success: true,
      message:
        "Registration successful. Verification email sent. Please verify your email before login."
    });
  } catch (error) {
    console.error("Register error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during registration"
    });
  }
});

app.get("/api/verify-email", async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.send(`
        <h2>Verification failed</h2>
        <p>No token found.</p>
      `);
    }

    const decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: ["HS256"]
    });

    if (decoded.purpose !== "email_verification") {
      return res.send(`
        <h2>Verification failed</h2>
        <p>Invalid token purpose.</p>
      `);
    }

    const users = await readUsers();

    const userIndex = users.findIndex(
      (user) => user.id === decoded.uid && user.email === decoded.email
    );

    if (userIndex === -1) {
      return res.send(`
        <h2>Verification failed</h2>
        <p>User not found.</p>
      `);
    }

    users[userIndex].emailVerified = true;
    users[userIndex].verifiedAt = Date.now();

    await writeUsers(users);

    return res.send(`
      <div style="font-family: Arial, sans-serif; padding: 30px;">
        <h2 style="color: green;">Email verified successfully</h2>
        <p>Your Aidoryx account is now verified.</p>
        <p>You can now login.</p>

        <a href="${FRONTEND_URL}"
           style="
             color: white;
             background: #2563eb;
             padding: 12px 18px;
             border-radius: 8px;
             text-decoration: none;
             font-weight: bold;
           ">
          Go to Aidoryx Login
        </a>
      </div>
    `);
  } catch (error) {
    console.error("Verify email error:", error);

    return res.send(`
      <div style="font-family: Arial, sans-serif; padding: 30px;">
        <h2 style="color: red;">Verification failed</h2>
        <p>Token is invalid or expired.</p>
        <p>Please register again or request a new verification email.</p>
      </div>
    `);
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const users = await readUsers();

    const user = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase().trim()
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const passwordCorrect = await bcrypt.compare(password, user.password);

    if (!passwordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    if (!user.emailVerified) {
      return res.status(403).json({
        success: false,
        message:
          "Email not verified. Please check your inbox/spam and verify your email before login."
      });
    }

    const loginToken = generateLoginToken(user);

    return res.json({
      success: true,
      message: "Login successful",
      token: loginToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        city: user.city,
        emailVerified: user.emailVerified
      }
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during login"
    });
  }
});

app.get("/api/protected", verifyLoginToken, (req, res) => {
  return res.json({
    success: true,
    message: "JWT verified successfully. Protected route accessed.",
    user: req.user
  });
});

app.listen(PORT, () => {
  console.log(`Aidoryx JWT backend running on http://localhost:${PORT}`);
});
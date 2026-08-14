import React, { useEffect, useState } from "react";
import "../App.css";
import { auth } from "../services/firebase";

const API_BASE_URL = "http://127.0.0.1:5000/api";

function AdminPanel() {
  const [loading, setLoading] = useState(true);
  const [adminError, setAdminError] = useState("");
  const [adminData, setAdminData] = useState(null);

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalComplaints: 0,
    pendingComplaints: 0,
    resolvedComplaints: 0,
    totalPayments: 0,
    verifiedUsers: 0,
  });

  const activities = [
    {
      title: "Firebase Authentication",
      desc: "User login and email verification enabled.",
      icon: "🔐",
      status: "Active",
    },
    {
      title: "JWT Security",
      desc: "Protected backend API verification is enabled.",
      icon: "🛡️",
      status: "Secure",
    },
    {
      title: "Razorpay Payment Gateway",
      desc: "Payment module ready for donations and premium services.",
      icon: "💳",
      status: "Ready",
    },
    {
      title: "Citizen Complaints",
      desc: "Complaint tracking and status monitoring available.",
      icon: "📝",
      status: "Live",
    },
  ];

  const verifyAdminAccess = async () => {
    try {
      setLoading(true);
      setAdminError("");

      const user = auth.currentUser;

      if (!user) {
        throw new Error("No user logged in. Please login first.");
      }

      const token = await user.getIdToken(true);

      const response = await fetch(`${API_BASE_URL}/admin/verify`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Admin verification failed.");
      }

      setAdminData(data);

      setStats({
        totalUsers: 125,
        totalComplaints: 48,
        pendingComplaints: 19,
        resolvedComplaints: 29,
        totalPayments: 12,
        verifiedUsers: 93,
      });
    } catch (error) {
      console.error("Admin verification error:", error);
      setAdminError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    verifyAdminAccess();
  }, []);

  if (loading) {
    return (
      <div className="admin-panel-page">
        <div className="admin-card">
          <h2>Checking Admin Access...</h2>
          <p>Please wait while Aidoryx verifies your Firebase JWT token.</p>
        </div>
      </div>
    );
  }

  if (adminError) {
    return (
      <div className="admin-panel-page">
        <div className="admin-card">
          <h2>Admin Access Failed</h2>
          <p>{adminError}</p>

          <button type="button" onClick={verifyAdminAccess}>
            Try Again
          </button>

          <p style={{ marginTop: "15px" }}>
            Login using your admin email:
            <strong> ramutolamatti121@gmail.com</strong>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-panel-page">
      <section className="admin-hero">
        <div>
          <div className="admin-badge">🛡️ Aidoryx Control Center</div>

          <h1>
            Admin <span>Panel</span>
          </h1>

          <p>
            Manage users, complaints, JWT security, payments, connected APIs,
            and citizen service activities from one professional dashboard.
          </p>

          {adminData && (
            <p>
              Logged in as Admin: <strong>{adminData.admin_email}</strong>
            </p>
          )}
        </div>

        <div className="admin-security-box">
          <h3>System Security</h3>

          <div className="admin-security-row">
            <span>Firebase Auth</span>
            <b>Active</b>
          </div>

          <div className="admin-security-row">
            <span>JWT Verification</span>
            <b>Secure</b>
          </div>

          <div className="admin-security-row">
            <span>Email Verification</span>
            <b>Enabled</b>
          </div>

          <div className="admin-security-row">
            <span>Protected APIs</span>
            <b>Online</b>
          </div>
        </div>
      </section>

      <section className="admin-stats-grid">
        <div className="admin-stat-card">
          <span>👥</span>
          <h2>{stats.totalUsers}</h2>
          <p>Total Users</p>
        </div>

        <div className="admin-stat-card">
          <span>✅</span>
          <h2>{stats.verifiedUsers}</h2>
          <p>Verified Users</p>
        </div>

        <div className="admin-stat-card">
          <span>📝</span>
          <h2>{stats.totalComplaints}</h2>
          <p>Total Complaints</p>
        </div>

        <div className="admin-stat-card">
          <span>⏳</span>
          <h2>{stats.pendingComplaints}</h2>
          <p>Pending Complaints</p>
        </div>

        <div className="admin-stat-card">
          <span>🏁</span>
          <h2>{stats.resolvedComplaints}</h2>
          <p>Resolved Complaints</p>
        </div>

        <div className="admin-stat-card">
          <span>💳</span>
          <h2>{stats.totalPayments}</h2>
          <p>Payments</p>
        </div>
      </section>

      <section className="admin-main-grid">
        <div className="admin-card">
          <h2>Service Monitoring</h2>

          {activities.map((item, index) => (
            <div className="admin-activity-item" key={index}>
              <div className="admin-activity-icon">{item.icon}</div>

              <div>
                <h4>{item.title}</h4>
                <p>{item.desc}</p>
              </div>

              <strong>{item.status}</strong>
            </div>
          ))}
        </div>

        <div className="admin-card">
          <h2>Complaint Management</h2>

          <div className="admin-complaint-box pending">
            <h3>Road Damage Complaint</h3>
            <p>Location: Bengaluru</p>
            <span>Pending</span>
          </div>

          <div className="admin-complaint-box review">
            <h3>Street Light Issue</h3>
            <p>Location: Mysuru</p>
            <span>In Review</span>
          </div>

          <div className="admin-complaint-box resolved">
            <h3>Garbage Collection Issue</h3>
            <p>Location: Tumakuru</p>
            <span>Resolved</span>
          </div>
        </div>
      </section>

      <section className="admin-actions-section">
        <h2>Admin Quick Actions</h2>

        <div className="admin-actions-grid">
          <button type="button">View Users</button>
          <button type="button">Manage Complaints</button>
          <button type="button">Check JWT Security</button>
          <button type="button">View Payments</button>
          <button type="button">Export Report</button>
          <button type="button">System Health</button>
        </div>
      </section>
    </div>
  );
}

export default AdminPanel;
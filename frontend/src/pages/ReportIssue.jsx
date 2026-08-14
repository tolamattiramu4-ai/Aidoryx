import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { saveComplaint } from "../services/complaintService";
import "./ReportIssue.css";
export default function ReportIssue() {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("Street Light Issue");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !location.trim() || !category.trim() || !description.trim()) {
      alert("Please fill all fields");
      return;
    }

    try {
      setLoading(true);

      await saveComplaint({
        name,
        category,
        location,
        description,
      });

      setSuccess(true);

      // Reset form
      setName("");
      setLocation("");
      setCategory("Street Light Issue");
      setDescription("");

      // Auto-navigate to reports after 3 seconds
      setTimeout(() => {
        navigate("/reports");
      }, 3000);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={styles.page}>
        <div style={styles.successCard}>
          <div style={styles.successIcon}>✅</div>
          <h2 style={styles.successTitle}>Complaint Submitted Successfully!</h2>
          <p style={styles.successText}>
            Your complaint has been saved and is now visible to the community.
          </p>
          <p style={styles.successSubtext}>
            Redirecting to view all complaints...
          </p>
          <button
            onClick={() => navigate("/reports")}
            style={styles.successButton}
          >
            View All Complaints Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.heading}>📸 Report Local Issue</h1>

        <p style={styles.subText}>
          Submit civic issues like road damage, water problems, garbage,
          electricity, and street lights.
        </p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>Your Name</label>
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={styles.input}
          />

          <label style={styles.label}>Location / Area</label>
          <input
            type="text"
            placeholder="Example: Mysuru, Rajajinagar, Jamkhandi"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            style={styles.input}
          />

          <label style={styles.label}>Issue Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={styles.input}
          >
            <option>Street Light Issue</option>
            <option>Road Damage</option>
            <option>Garbage Problem</option>
            <option>Water Problem</option>
            <option>Electricity Problem</option>
            <option>Drainage Problem</option>
            <option>Public Safety Issue</option>
            <option>Other</option>
          </select>

          <label style={styles.label}>Describe the Issue</label>
          <textarea
            placeholder="Explain the issue clearly..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={styles.textarea}
          />

          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? "Submitting..." : "Submit Report"}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0f172a, #1e293b)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "30px",
    color: "white",
  },
  card: {
    width: "100%",
    maxWidth: "650px",
    background: "rgba(254, 255, 255, 0.95)",
    padding: "35px",
    borderRadius: "24px",
    boxShadow: "0 25px 70px rgba(255, 255, 255, 0.45)",
    border: "1px solid rgba(251, 253, 255, 0.3)",
  },
  successCard: {
    width: "100%",
    maxWidth: "500px",
    background: "linear-gradient(135deg, rgba(255, 255, 255, 0.96), rgb(34, 197, 94))",
    padding: "50px 35px",
    borderRadius: "24px",
    boxShadow: "0 25px 70px rgb(16, 185, 129)",
    border: "2px solid rgb(16, 185, 129)",
    textAlign: "center",
    animation: "scaleIn 0.6s ease-out",
  },
  successIcon: {
    fontSize: "64px",
    marginBottom: "20px",
    animation: "bounce 0.8s ease-in-out",
  },
  successTitle: {
    fontSize: "28px",
    marginBottom: "15px",
    color: "#10b981",
    fontWeight: "700",
  },
  successText: {
    fontSize: "16px",
    color: "#cbd5e1",
    marginBottom: "10px",
    lineHeight: "1.6",
  },
  successSubtext: {
    fontSize: "14px",
    color: "#ffffff",
    marginBottom: "30px",
    fontStyle: "italic",
  },
  successButton: {
    padding: "14px 32px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(135deg, #10b981, #059669)",
    color: "white",
    fontWeight: "700",
    fontSize: "16px",
    cursor: "pointer",
    transition: "all 0.3s ease",
  },
  heading: {
    fontSize: "32px",
    marginBottom: "10px",
    textAlign: "center",
  },
  subText: {
    textAlign: "center",
    color: "#ffffff",
    marginBottom: "28px",
    lineHeight: "1.6",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  label: {
    fontWeight: "600",
    color: "#ffffff",
  },
  input: {
    padding: "14px",
    borderRadius: "12px",
    border: "1px solid #ffffff",
    background: "#fdfdff",
    color: "white",
    fontSize: "15px",
    outline: "none",
    transition: "all 0.3s ease",
  },
  textarea: {
    padding: "14px",
    borderRadius: "12px",
    border: "1px solid rgb(255, 255, 255)",
    background: "#002fff",
    color: "white",
    fontSize: "15px",
    minHeight: "130px",
    resize: "vertical",
    outline: "none",
    transition: "all 0.3s ease",
  },
  button: {
    marginTop: "12px",
    padding: "15px",
    borderRadius: "14px",
    border: "none",
    background: "linear-gradient(135deg, #2563eb, #22c55e)",
    color: "white",
    fontWeight: "700",
    fontSize: "16px",
    cursor: "pointer",
    transition: "all 0.3s ease",
  },
};
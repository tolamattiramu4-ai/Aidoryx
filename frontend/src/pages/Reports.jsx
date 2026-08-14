import { useState, useEffect, useCallback, useMemo } from "react";
import { getAllComplaints } from "../services/complaintService";
import "./Reports.css";

function Reports() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");

  const categoryEmojis = {
    "Street Light Issue": "💡",
    "Road Damage": "🛣️",
    "Garbage Problem": "🗑️",
    "Water Problem": "💧",
    "Electricity Problem": "⚡",
    "Drainage Problem": "🌊",
    "Public Safety Issue": "🚨",
    Other: "❓",
  };

  const statusColors = {
    Pending: "#f59e0b",
    "In Progress": "#3b82f6",
    Resolved: "#10b981",
  };

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllComplaints();
      setComplaints(data);
    } catch (error) {
      console.error("Error loading complaints:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await getAllComplaints();
        setComplaints(data);
      } catch (error) {
        console.error("Error loading complaints:", error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Compute filtered complaints using useMemo instead of useState + useEffect
  const filteredComplaints = useMemo(() => {
    let filtered = complaints;

    // Filter by search term
    if (searchTerm.trim()) {
      filtered = filtered.filter(
        (complaint) =>
          complaint.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
          complaint.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          complaint.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== "All") {
      filtered = filtered.filter((complaint) => complaint.category === selectedCategory);
    }

    // Filter by status
    if (selectedStatus !== "All") {
      filtered = filtered.filter((complaint) => complaint.status === selectedStatus);
    }

    return filtered;
  }, [searchTerm, selectedCategory, selectedStatus, complaints]);

  const categories = useMemo(() => ["All", ...new Set(complaints.map((c) => c.category))], [complaints]);
  const statuses = useMemo(() => ["All", ...new Set(complaints.map((c) => c.status))], [complaints]);

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="reports-container">
      <div className="reports-header">
        <h1>🗂️ All Submitted Complaints</h1>
        <p className="header-subtitle">
          View and track civic issues reported by community members
        </p>
      </div>

      {/* Filters Section */}
      <div className="filters-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 Search by location, name, or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-row">
          <div className="filter-group">
            <label>Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="filter-select"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "All" ? "All Categories" : `${categoryEmojis[cat] || "📌"} ${cat}`}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="filter-select"
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status === "All" ? "All Status" : status}
                </option>
              ))}
            </select>
          </div>

          <button onClick={fetchComplaints} className="refresh-btn">
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Results Counter */}
      <div className="results-info">
        Found <strong>{filteredComplaints.length}</strong> complaint{filteredComplaints.length !== 1 ? "s" : ""}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading complaints...</p>
        </div>
      )}

      {/* No Results */}
      {!loading && filteredComplaints.length === 0 && (
        <div className="empty-state">
          <p className="empty-icon">📭</p>
          <p className="empty-text">No complaints found</p>
          <p className="empty-subtext">Try adjusting your filters or search term</p>
        </div>
      )}

      {/* Complaints Grid */}
      {!loading && filteredComplaints.length > 0 && (
        <div className="complaints-grid">
          {filteredComplaints.map((complaint) => (
            <div key={complaint.id} className="complaint-card">
              <div className="card-header">
                <div className="card-title-section">
                  <span className="category-emoji">
                    {categoryEmojis[complaint.category] || "📌"}
                  </span>
                  <div className="title-text">
                    <h3 className="complaint-category">{complaint.category}</h3>
                    <p className="complaint-location">📍 {complaint.location}</p>
                  </div>
                </div>
                <div
                  className="status-badge"
                  style={{ backgroundColor: statusColors[complaint.status] }}
                >
                  {complaint.status}
                </div>
              </div>

              <div className="card-content">
                <p className="complaint-description">{complaint.description}</p>
              </div>

              <div className="card-footer">
                <div className="footer-info">
                  <span className="reporter-name">👤 {complaint.name}</span>
                  <span className="report-date">📅 {formatDate(complaint.createdAt)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Reports;
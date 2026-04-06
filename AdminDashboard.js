import React, { useEffect, useState } from "react";
import axios from "axios";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);

  const fetchComplaints = async () => {
    try {
      const token = localStorage.getItem("token"); // ✅ GET TOKEN

      const res = await axios.get(
        "http://localhost:5000/api/complaints",
        {
          headers: { Authorization: token } // ✅ SEND TOKEN
        }
      );

      setComplaints(res.data);
    } catch (err) {
      console.error("Error fetching complaints:", err);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const resolveComplaint = async (id) => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.put(
        `http://localhost:5000/api/complaints/${id}`,
        {},
        {
          headers: { Authorization: token } // ✅ ADD TOKEN
        }
      );

      setComplaints(prev =>
        prev.map(c => c._id === id ? { ...c, status: res.data.status } : c)
      );
    } catch (err) {
      console.error("Error resolving complaint:", err);
    }
  };

  const deleteComplaint = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await axios.delete(
        `http://localhost:5000/api/complaints/${id}`,
        {
          headers: { Authorization: token } // ✅ ADD TOKEN
        }
      );

      setComplaints(prev => prev.filter(c => c._id !== id));
    } catch (err) {
      console.error("Error deleting complaint:", err);
    }
  };

  return (
    <div className="dashboard-container">
      <h2 className="dashboard-title">📋 Admin Dashboard</h2>

      {complaints.length === 0 ? (
        <p className="empty-message">No complaints found.</p>
      ) : (
        <table className="complaints-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Category</th>
              <th>Issue</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {complaints.map(c => (
              <tr key={c._id}>
                <td>{c.student}</td>
                <td>{c.category}</td>
                <td>{c.issue}</td>
                <td className={c.status === "Resolved" ? "resolved" : "pending"}>
                  {c.status}
                </td>
                <td>
                  <button
                    className="resolve-btn"
                    onClick={() => resolveComplaint(c._id)}
                  >
                    Resolve
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => deleteComplaint(c._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AdminDashboard;
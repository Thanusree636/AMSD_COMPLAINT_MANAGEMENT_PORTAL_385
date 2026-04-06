import React, { useEffect, useState } from "react";
import axios from "axios";
import ComplaintForm from "../components/ComplaintForm"; // ✅ IMPORT
import "../styles/Dashboard.css";

function StudentDashboard() {
  const [complaints, setComplaints] = useState([]);

  const fetchComplaints = async () => {
    try {
      const token = localStorage.getItem("token");
      const email = localStorage.getItem("email");

      const res = await axios.get(
        "http://localhost:5000/api/complaints/student",
        {
          headers: { Authorization: token },
          params: { student: email }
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

  return (
    <div className="dashboard-container">
      <h2 className="dashboard-title">🎓 Student Dashboard</h2>

      {/* ✅ SHOW FORM */}
      <ComplaintForm onSuccess={fetchComplaints} />

      {complaints.length === 0 ? (
        <p className="empty-message">
          You have not submitted any complaints yet.
        </p>
      ) : (
        <table className="complaints-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Issue</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {complaints.map((c) => (
              <tr key={c._id}>
                <td>{c.category}</td>
                <td>{c.issue}</td>
                <td className={c.status === "Resolved" ? "resolved" : "pending"}>
                  {c.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default StudentDashboard;
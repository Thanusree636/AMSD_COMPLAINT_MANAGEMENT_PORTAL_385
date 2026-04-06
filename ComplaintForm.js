import React, { useState } from "react";
import axios from "axios";
import "./ComplaintForm.css";

function ComplaintForm({ onSuccess }) {
  const [category, setCategory] = useState("");
  const [issue, setIssue] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    const email = localStorage.getItem("email");

    try {
      await axios.post(
        "http://localhost:5000/api/complaints",
        { student: email, category, issue },
        { headers: { Authorization: token } }
      );

      alert("✅ Complaint submitted!");

      // reset form
      setCategory("");
      setIssue("");

      // ✅ refresh dashboard
      if (onSuccess) onSuccess();

    } catch (err) {
      console.error("Error submitting complaint:", err);
      alert("❌ Failed to submit complaint");
    }
  };

  return (
    <div className="form-container">
      <h2>Submit a Complaint</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Category (e.g., Hostel, Academics)"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
        />
        <textarea
          placeholder="Describe your issue"
          value={issue}
          onChange={(e) => setIssue(e.target.value)}
          required
        />
        <button type="submit">Submit Complaint</button>
      </form>
    </div>
  );
}

export default ComplaintForm;
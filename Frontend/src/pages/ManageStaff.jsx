import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./ManageStaff.css";

export default function ManageStaff() {
  const [staffList, setStaffList] = useState([]);
  const [newStaff, setNewStaff] = useState({
    name: "",
    email: "",
    phone: "",
    position: "",
  });
  const [editingId, setEditingId] = useState(null);
  const navigate = useNavigate(); 

  const token = localStorage.getItem("access_token");

  useEffect(() => {
    fetchStaff();
  }, []);

  // ✅ Fetch all staff
  const fetchStaff = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/staff/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStaffList(res.data);
    } catch (err) {
      console.error("Error fetching staff:", err);
    }
  };

  // ✅ Handle input change
  const handleChange = (e) => {
    setNewStaff({ ...newStaff, [e.target.name]: e.target.value });
  };

  // ✅ Add or Update staff
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(
          `http://localhost:8000/api/staff/${editingId}/`,
          newStaff,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert("✅ Staff updated successfully!");
      } else {
        await axios.post("http://localhost:8000/api/staff/", newStaff, {
          headers: { Authorization: `Bearer ${token}` },
        });
        alert("✅ Staff added successfully!");
      }

      setNewStaff({ name: "", email: "", phone: "", position: "" });
      setEditingId(null);
      fetchStaff();
    } catch (err) {
      console.error("Error saving staff:", err.response?.data || err);
      alert("❌ Failed to save staff details.");
    }
  };

  // ✅ Edit staff
  const handleEdit = (staff) => {
    setNewStaff({
      name: staff.name,
      email: staff.email,
      phone: staff.phone,
      position: staff.position,
    });
    setEditingId(staff.id);
  };

  // ✅ Delete staff
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this staff?")) {
      try {
        await axios.delete(`http://localhost:8000/api/staff/${id}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        alert("🗑️ Staff deleted successfully!");
        fetchStaff();
      } catch (err) {
        console.error("Error deleting staff:", err);
      }
    }
  };

  // ✅ Go back to dashboard
  const handleBack = () => {
    navigate("/dashboard");
  };

  return (
    <div className="manage-staff-container">
      <div className="header-section">
        <h2>👥 Manage Staff</h2>
        <button className="back-btn" onClick={handleBack}>
          ← Back to Dashboard
        </button>
      </div>

      {/* Add / Edit Form */}
      <form onSubmit={handleSubmit} className="staff-form">
        <h3>{editingId ? " Edit Staff" : " Add New Staff"}</h3>

        <input
          type="text"
          name="name"
          placeholder="Full Name"
          value={newStaff.name}
          onChange={handleChange}
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={newStaff.email}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="phone"
          placeholder="Phone"
          value={newStaff.phone}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="position"
          placeholder="Position (e.g. Receptionist)"
          value={newStaff.position}
          onChange={handleChange}
          required
        />

        <div className="form-actions">
          <button type="submit">
            {editingId ? "Update Staff" : "Save Staff"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setNewStaff({ name: "", email: "", phone: "", position: "" });
              }}
              className="cancel-btn"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Staff List */}
      <table className="staff-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Position</th>
            <th>Joined Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {staffList.map((staff) => (
            <tr key={staff.id}>
              <td>{staff.id}</td>
              <td>{staff.name}</td>
              <td>{staff.email}</td>
              <td>{staff.phone}</td>
              <td>{staff.position}</td>
              <td>{staff.joined_date}</td>
              <td>
                <button onClick={() => handleEdit(staff)} className="edit-btn">
                   Edit
                </button>
                <button
                  onClick={() => handleDelete(staff.id)}
                  className="delete-btn"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

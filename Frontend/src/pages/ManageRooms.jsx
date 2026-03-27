import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./ManageRooms.css";

export default function ManageRooms() {
  const [rooms, setRooms] = useState([]);
  const [newRoom, setNewRoom] = useState({
    room_number: "",
    room_type: "",
    price: "",
    status: "available",
    description: "",
  });
  const [editingId, setEditingId] = useState(null);
  const navigate = useNavigate();

  const token = localStorage.getItem("access_token");

  useEffect(() => {
    fetchRooms();
  }, []);

  // ✅ Fetch all rooms
  const fetchRooms = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/rooms/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRooms(res.data);
    } catch (err) {
      console.error("Error fetching rooms:", err);
    }
  };

  // ✅ Handle input change
  const handleChange = (e) => {
    setNewRoom({ ...newRoom, [e.target.name]: e.target.value });
  };

  // ✅ Add or Update Room
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.patch(
          `http://localhost:8000/api/rooms/${editingId}/`,
          newRoom,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert("✅ Room updated successfully!");
      } else {
        await axios.post("http://localhost:8000/api/rooms/", newRoom, {
          headers: { Authorization: `Bearer ${token}` },
        });
        alert("✅ Room added successfully!");
      }

      setNewRoom({
        room_number: "",
        room_type: "",
        price: "",
        status: "available",
        description: "",
      });
      setEditingId(null);
      fetchRooms();
    } catch (err) {
      console.error("Error saving room:", err.response?.data || err);
      alert("❌ Failed to save room. Please check console for details.");
    }
  };

  // ✅ Edit Room
  const handleEdit = (room) => {
    setNewRoom({
      room_number: room.room_number,
      room_type: room.room_type,
      price: room.price,
      status: room.status,
      description: room.description,
    });
    setEditingId(room.id);
  };

  // ✅ Delete Room
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this room?")) {
      try {
        await axios.delete(`http://localhost:8000/api/rooms/${id}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        alert("🗑️ Room deleted successfully!");
        fetchRooms();
      } catch (err) {
        console.error("Error deleting room:", err);
      }
    }
  };

  // ✅ Back to Dashboard
  const handleBack = () => {
    navigate("/dashboard");
  };

  return (
    <div className="manage-rooms-container">
      <div className="header-section">
        <h2>🛏️ Manage Rooms</h2>
        <button className="back-btn" onClick={handleBack}>
          ← Back to Dashboard
        </button>
      </div>

      {/* Add / Edit Room Form */}
      <form onSubmit={handleSubmit} className="room-form">
        <h3>{editingId ? "✏️ Edit Room" : "➕ Add New Room"}</h3>

        <input
          type="text"
          name="room_number"
          placeholder="Room Number"
          value={newRoom.room_number}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="room_type"
          placeholder="Room Type (e.g. Deluxe)"
          value={newRoom.room_type}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="price"
          placeholder="Price per Night"
          value={newRoom.price}
          onChange={handleChange}
          required
        />

        <select
          name="status"
          value={newRoom.status}
          onChange={handleChange}
          required
        >
          <option value="available">Available</option>
          <option value="booked">Booked</option>
          <option value="maintenance">Maintenance</option>
        </select>

        <textarea
          name="description"
          placeholder="Description"
          value={newRoom.description}
          onChange={handleChange}
          rows="3"
        ></textarea>

        <div className="form-actions">
          <button type="submit">
            {editingId ? "Update Room" : "Save Room"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setNewRoom({
                  room_number: "",
                  room_type: "",
                  price: "",
                  status: "available",
                  description: "",
                });
              }}
              className="cancel-btn"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Room Table */}
      <table className="room-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Room Number</th>
            <th>Type</th>
            <th>Price</th>
            <th>Status</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rooms.map((room) => (
            <tr key={room.id}>
              <td>{room.id}</td>
              <td>{room.room_number}</td>
              <td>{room.room_type}</td>
              <td>₹{room.price}</td>
              <td
                className={`status ${
                  room.status === "available"
                    ? "available"
                    : room.status === "booked"
                    ? "booked"
                    : "maintenance"
                }`}
              >
                {room.status}
              </td>
              <td>{room.description || "—"}</td>
              <td>
                <button onClick={() => handleEdit(room)} className="edit-btn">
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(room.id)}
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

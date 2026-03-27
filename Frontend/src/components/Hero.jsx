import React, { useState } from "react";
import axios from "axios";
import "./Hero.css";

export default function Hero() {
  const [formData, setFormData] = useState({
    checkIn: "",
    checkOut: "",
    guests: "",
    room_type: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSearch = async () => {
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/check-availability/", formData);
      alert(res.data.message);
    } catch (err) {
      console.error(err);
      alert("Error checking availability.");
    }
  };

  return (
    <section className="hero" id="home">
      <div className="overlay"></div>
      <div className="hero-content">
        <h1>Find Your Perfect Stay</h1>
        <p>Book the best hotels at affordable prices – anytime, anywhere.</p>

        <div className="search-bar">
          <input type="date" name="checkIn" value={formData.checkIn} onChange={handleChange} />
          <input type="date" name="checkOut" value={formData.checkOut} onChange={handleChange} />
          <input type="number" name="guests" placeholder="Guests" value={formData.guests} onChange={handleChange} />
          <input type="text" name="room_type" placeholder="Room Type" value={formData.room_type} onChange={handleChange} />
          <button onClick={handleSearch}>Check Availability</button>
        </div>
      </div>
    </section>
  );
}

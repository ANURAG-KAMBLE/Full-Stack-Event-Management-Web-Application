// src/pages/AdminCreateEvent.jsx
import { useState } from "react";
import { createEvent } from "../api/eventService";

/** format Date object or yyyy-mm-dd string to "yyyy-MM-dd" */
function formatDateToYMD(value) {
  if (!value) return null;
  const d = new Date(value);
  if (isNaN(d)) {
    // maybe already "yyyy-M-d" string — normalize
    const parts = String(value).split("-");
    if (parts.length === 3) {
      const yyyy = parts[0];
      const mm = String(parts[1]).padStart(2, "0");
      const dd = String(parts[2]).padStart(2, "0");
      return `${yyyy}-${mm}-${dd}`;
    }
    return value;
  }
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function AdminCreateEvent({ onCreated }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [fee, setFee] = useState("");

  const [loading, setLoading] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name || !startDate || !endDate || !fee) {
      alert("Name, dates and fee are required");
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim() || null,
      fee: parseFloat(fee),
      startDate: formatDateToYMD(startDate),
      endDate: formatDateToYMD(endDate)
    };

    try {
      setLoading(true);
      const res = await createEvent(payload);
      alert("Event created");
      setName(""); setDescription(""); setStartDate(""); setEndDate(""); setFee("");
      if (onCreated) onCreated(res.data);
    } catch (err) {
      console.error("Create event failed:", err?.response?.status, err?.response?.data);
      if (err?.response?.status === 409) {
        alert("An event with the same name already exists.");
      } else if (err?.response?.status === 401) {
        alert("Unauthorized. Make sure you are logged in as admin.");
      } else {
        alert("Failed to create event.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleCreate} style={{ border: "1px solid #ddd", padding: 12, marginBottom: 12 }}>
      <h3>Create Event</h3>

      <label>
        Name<br />
        <input value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <br />

      <label>
        Description<br />
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>
      <br />

      <label>
        Start Date<br />
        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
      </label>
      <br />

      <label>
        End Date<br />
        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
      </label>
      <br />

      <label>
        Fee<br />
        <input type="number" step="0.01" value={fee} onChange={(e) => setFee(e.target.value)} required />
      </label>
      <br />

      <button type="submit" disabled={loading}>{loading ? "Creating..." : "Create Event"}</button>
    </form>
  );
}

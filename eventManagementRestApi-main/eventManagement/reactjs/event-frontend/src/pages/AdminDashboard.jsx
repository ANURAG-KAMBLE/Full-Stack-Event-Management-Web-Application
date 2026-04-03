import { useEffect, useState } from "react";
import { getAdminEvents, updateEvent, deleteEvent } from "../api/eventService";
import AdminCreateEvent from "./AdminCreateEvent";
import Navbar from "../components/Navbar";

export default function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", startDate: "", endDate: "", fee: "" });

  const load = async (p = 0) => {
    try {
      const res = await getAdminEvents({ page: p, size });
      const content = res?.data?.content ?? res?.data ?? [];
      setEvents(content);
      setPage(p);
    } catch (err) {
      console.error("Failed to load admin events:", err);
      alert("Failed to load admin events");
    }
  };

  useEffect(() => {
    load(0);
  }, []);

  const startEdit = (e) => {
    setEditingId(e.id);
    setForm({ 
      name: e.name || "", 
      description: e.description || "", 
      startDate: e.startDate || "", 
      endDate: e.endDate || "", 
      fee: e.fee || "" 
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ name: "", description: "", startDate: "", endDate: "", fee: "" });
  };

  const saveEdit = async () => {
    try {
      const payload = {
        name: form.name,
        description: form.description,
        fee: parseFloat(form.fee),
        startDate: form.startDate,
        endDate: form.endDate
      };
      await updateEvent(editingId, payload);
      alert("Event updated");
      cancelEdit();
      load(page);
    } catch (err) {
      console.error("Update failed:", err);
      if (err?.response?.status === 409) alert("Conflict: event name already exists");
      else alert("Update failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this event?")) return;
    try {
      await deleteEvent(id);
      alert("Deleted");
      load(page);
    } catch (err) {
      console.error("Delete failed:", err);
      if (err?.response?.status === 401) {
        alert("Unauthorized");
      } else {
        alert("Delete failed");
      }
    }
  };

  return (
    <div>
      <Navbar />
      <div style={{ padding: 12 }}>
        <h2>Admin Dashboard</h2>

        <AdminCreateEvent onCreated={() => load(page)} />

        {events.length === 0 ? <p>No events.</p> : events.map(e => (
          <div key={e.id} style={{ border: "1px solid #eee", marginBottom: 8, padding: 8 }}>
            {editingId === e.id ? (
              <>
                <input value={form.name} onChange={ev => setForm(f => ({...f, name: ev.target.value}))} />
                <br />
                <textarea value={form.description} onChange={ev => setForm(f => ({...f, description: ev.target.value}))} />
                <br />
                <label>Start <input type="date" value={form.startDate} onChange={ev => setForm(f => ({...f, startDate: ev.target.value}))} /></label>
                <label> End <input type="date" value={form.endDate} onChange={ev => setForm(f => ({...f, endDate: ev.target.value}))} /></label>
                <br />
                <input type="number" step="0.01" value={form.fee} onChange={ev => setForm(f => ({...f, fee: ev.target.value}))} />
                <br />
                <button onClick={saveEdit}>Save</button>
                <button onClick={cancelEdit} style={{ marginLeft: 8 }}>Cancel</button>
              </>
            ) : (
              <>
                <h3>{e.name}</h3>
                <p>{e.description}</p>
                <p>Fee: {e.fee} | Dates: {e.startDate} → {e.endDate}</p>
                <button onClick={() => startEdit(e)}>Edit</button>
                <button onClick={() => handleDelete(e.id)} style={{ marginLeft: 8 }}>Delete</button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

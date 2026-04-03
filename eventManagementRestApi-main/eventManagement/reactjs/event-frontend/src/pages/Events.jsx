import { useEffect, useState } from "react";
import { getEvents, getMyEvents, joinEvent } from "../api/eventService";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Navbar from "../components/Navbar";

export default function Events() {
  const { token } = useAuth();
  const [events, setEvents] = useState([]);
  const [joinedIds, setJoinedIds] = useState(new Set());
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) return;

    let mounted = true;

    (async () => {
      try {
        const [allRes, myRes] = await Promise.all([
          getEvents(),
          getMyEvents(),
        ]);

        if (!mounted) return;

        setEvents(allRes.data || []);

        const joined = new Set((myRes.data || []).map(e => e.id));
        setJoinedIds(joined);

      } catch (err) {
        console.error("Failed to load events or my events:", err);

        if (err?.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/");
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [token, navigate]);

  // ✅ THIS WAS MISSING
  const handleJoin = async (eventId) => {
    if (joinedIds.has(eventId)) {
      alert("You already joined this event");
      return;
    }

    try {
      await joinEvent(eventId);

      setJoinedIds(prev => {
        const next = new Set(prev);
        next.add(eventId);
        return next;
      });

      alert("Joined successfully");
    } catch (err) {
      console.error("Join failed:", err);

      if (err?.response?.status === 409) {
        alert("You already joined this event");
        setJoinedIds(prev => new Set(prev).add(eventId));
      } else if (err?.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/");
      } else {
        alert("Failed to join event");
      }
    }
  };

  return (
    <div>
      <Navbar />

      <div style={{ padding: 12 }}>
        <h2>All Events</h2>

        {events.length === 0 && <p>No events available.</p>}

        {events.map(e => {
          const already = joinedIds.has(e.id);

          return (
            <div
              key={e.id}
              style={{
                border: "1px solid #ddd",
                marginBottom: 8,
                padding: 8,
              }}
            >
              <h3>{e.name}</h3>
              <p>{e.description}</p>
              <p>
                Dates: {e.startDate} → {e.endDate} | Fee: {e.fee}
              </p>

              <button
                disabled={already}
                onClick={() => handleJoin(e.id)}
              >
                {already ? "Already Joined" : "Join"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

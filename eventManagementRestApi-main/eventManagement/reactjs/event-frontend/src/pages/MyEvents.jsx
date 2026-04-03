import { useEffect, useState } from "react";
import { getMyEvents, leaveEvent } from "../api/eventService";
import Navbar from "../components/Navbar";

export default function MyEvents() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    getMyEvents().then(res => setEvents(res.data));
  }, []);

  return (
    <div>
      <Navbar />
      <div style={{ padding: 12 }}>
        <h2>My Events</h2>
        {events.map(e => (
          <div key={e.id}>
            <h3>{e.name}</h3>
            <button onClick={() => leaveEvent(e.id).then(()=> setEvents(prev => prev.filter(x=>x.id!==e.id)))}>Leave</button>
          </div>
        ))}
      </div>
    </div>
  );
}

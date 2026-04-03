import { api } from "./axios";

export const getEvents = () => api.get("/event");
export const getMyEvents = () => api.get("/user/event");
export const createEvent = (event) => api.post("/event", event);
export const updateEvent = (id, event) => api.put(`/event/${id}`, event);
export const deleteEvent = (id) => api.delete(`/event/${id}`);
export const joinEvent = (eventId) => api.put(`/user/event/${eventId}`);
export const leaveEvent = (eventId) => api.delete(`/user/event/${eventId}`);
export const getAdminEvents = (params = { page: 0, size: 10 }) => api.get("/admin", { params });
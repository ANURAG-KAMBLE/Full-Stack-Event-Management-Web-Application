import { apiPublic } from "./axios";

export const register = (data) => apiPublic.post("/register", data);
export const login = (data) => apiPublic.post("/login", data);

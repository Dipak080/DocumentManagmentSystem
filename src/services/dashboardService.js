import API from "../api/api";

export const getDashboardStats  = ()           => API.get("/dashboard/stats");
export const getExpiringDocs    = (days = 7)   => API.get("/documents", { params: { expiring: days } });

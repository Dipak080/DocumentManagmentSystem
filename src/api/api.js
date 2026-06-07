import axios from "axios";
import appConfig from "../config";

const API = axios.create({
  baseURL: appConfig.API_URL,
});

API.interceptors.request.use((reqConfig) => {
  const token = localStorage.getItem("token");
  if (token) reqConfig.headers.Authorization = `Bearer ${token}`;
  return reqConfig;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = `${appConfig.BASENAME}/login`;
    }
    return Promise.reject(err);
  }
);

export default API;

import API from "../api/api";

export const sendOtp   = (phone) => API.post("/send-otp",    { phone });
export const verifyOtp = (data)  => API.post("/verify-otp",  data);

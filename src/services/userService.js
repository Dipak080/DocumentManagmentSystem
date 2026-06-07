import API from "../api/api";

const BASE = "/users";

export const getUsers      = ()         => API.get(BASE);
export const getUser       = (id)       => API.get(`${BASE}/${id}`);
export const createUser    = (data)     => API.post(BASE, data);
export const updateUser    = (id, data) => API.put(`${BASE}/${id}`, data);
export const toggleActive  = (id)       => API.put(`${BASE}/${id}/toggle-active`);
export const deleteUser    = (id)       => API.delete(`${BASE}/${id}`);

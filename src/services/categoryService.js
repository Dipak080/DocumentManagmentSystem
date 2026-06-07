import API from "../api/api";

const BASE = "/categories";

export const getCategories    = ()          => API.get(BASE);
export const getCategory      = (id)        => API.get(`${BASE}/${id}`);
export const createCategory   = (data)      => API.post(BASE, data);
export const updateCategory   = (id, data)  => API.put(`${BASE}/${id}`, data);
export const deleteCategory   = (id)        => API.delete(`${BASE}/${id}`);

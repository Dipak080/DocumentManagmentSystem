import API from "../api/api";

const BASE = "/departments";

export const getDepartments   = ()          => API.get(BASE);
export const getDepartment    = (id)        => API.get(`${BASE}/${id}`);
export const createDepartment = (data)      => API.post(BASE, data);
export const updateDepartment = (id, data)  => API.put(`${BASE}/${id}`, data);
export const deleteDepartment = (id)        => API.delete(`${BASE}/${id}`);

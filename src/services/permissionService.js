import API from "../api/api";

const BASE = "/permissions";

export const getPermissions    = ()          => API.get(BASE);
export const getPermission     = (id)        => API.get(`${BASE}/${id}`);
export const updatePermission  = (id, data)  => API.put(`${BASE}/${id}`, data);

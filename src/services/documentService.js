import API from "../api/api";

const BASE = "/documents";

export const getDocuments  = (params = {}) => API.get(BASE, { params });
export const uploadDocument = (formData)   => API.post(BASE, formData);
export const renewDocument  = (id, data)   => API.post(`${BASE}/${id}/renew`, data);
export const deleteDocument = (id)         => API.delete(`${BASE}/${id}`);
export const getTrash       = ()           => API.get(`${BASE}/trash`);
export const restoreDocument    = (id)     => API.post(`${BASE}/restore/${id}`);
export const forceDeleteDocument= (id)     => API.delete(`${BASE}/force/${id}`);

import API from "../api/api";

export const getPlans    = ()       => API.get("/plans");
export const upgradePlan = (planId) => API.post("/upgrade-plan", { plan_id: planId });

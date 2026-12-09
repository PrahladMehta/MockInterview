import api from "./client";

const unwrap = (res) => res.data.data;

/** Generate questions and create an on-going interview. */
export const startInterview = (settings) => api.post("/interviews", settings).then(unwrap);

/** @returns {Promise<{ items: object[], total: number, page: number, pages: number }>} */
export const listInterviews = (params) => api.get("/interviews", { params }).then(unwrap);

export const getInterview = (id) => api.get(`/interviews/${id}`).then(unwrap);

/** @returns {Promise<{ interview: object, followUpAdded: boolean }>} */
export const saveAnswer = (id, index, answer) =>
  api
    .put(`/interviews/${id}/questions/${index}`, answer)
    .then((res) => ({ interview: res.data.data, followUpAdded: res.data.followUpAdded }));

/** Score the interview. Can take up to a minute. */
export const submitInterview = (id) => api.post(`/interviews/${id}/submit`).then(unwrap);

export const deleteInterview = (id) => api.delete(`/interviews/${id}`);

export const getStats = () => api.get("/interviews/stats").then(unwrap);

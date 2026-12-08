import api from "./client";

// Superseded by the interview session API; kept until the interview page moves over.
export const getMockQuestion = (data) => api.post("/questions/generate", data);

export const createMockResult = (data) => api.post("/mock-results", data);

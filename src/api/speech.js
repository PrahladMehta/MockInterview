import api from "./client";

/** @returns {Promise<{ enabled: boolean, defaultVoice: string, voices: { id: string, description: string }[] }>} */
export const getSpeechVoices = () => api.get("/speech/voices").then((res) => res.data.data);

/** Natural AI speech for `text`, as an audio Blob. */
export const fetchSpeech = (text, voice) =>
  api
    .post("/speech", { text, voice }, { responseType: "blob", timeout: 45_000 })
    .then((res) => res.data);

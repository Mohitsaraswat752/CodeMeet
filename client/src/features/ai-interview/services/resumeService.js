import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data?.message) {
      error.message = error.response.data.message;
    } else if (!error.response) {
      error.message = "Unable to reach CodeMeet. Check your connection and try again.";
    }

    if (error.response?.status === 401 && window.location.pathname !== "/login") {
      window.location.assign("/login");
    }
    return Promise.reject(error);
  },
);

export const uploadResume = async (file, onUploadProgress) => {
  const formData = new FormData();
  formData.append("resume", file);
  const response = await api.post("/resumes/upload", formData, {
    onUploadProgress: (event) => {
      if (event.total) {
        onUploadProgress?.(Math.round((event.loaded * 100) / event.total));
      }
    },
  });
  return response.data;
};

export const getResumes = async () => {
  const response = await api.get("/resumes");
  return response.data.resumes;
};

export const analyzeResume = async (resumeId) => {
  const response = await api.post(`/resumes/${encodeURIComponent(resumeId)}/analyze`);
  return response.data.resume;
};

export const getResume = async (resumeId) => {
  const response = await api.get(`/resumes/${encodeURIComponent(resumeId)}`);
  return response.data.resume;
};

export const deleteResume = async (resumeId) => {
  const response = await api.delete(`/resumes/${encodeURIComponent(resumeId)}`);
  return response.data;
};

export const getInterviews = async () => {
  const response = await api.get("/interviews");
  return response.data.interviews;
};

export const createInterview = async (configuration) => {
  const response = await api.post("/interviews", configuration);
  return response.data.interview;
};

export const getInterview = async (interviewId) => {
  const response = await api.get(`/interviews/${encodeURIComponent(interviewId)}`);
  return response.data.interview;
};

export const submitAnswer = async (interviewId, answer) => {
  const response = await api.post(
    `/interviews/${encodeURIComponent(interviewId)}/answer`,
    answer,
  );
  return response.data;
};

export const finishInterview = async (interviewId) => {
  const response = await api.post(
    `/interviews/${encodeURIComponent(interviewId)}/submit`,
  );
  return response.data.interview;
};

export const deleteInterview = async (interviewId) => {
  const response = await api.delete(`/interviews/${encodeURIComponent(interviewId)}`);
  return response.data;
};

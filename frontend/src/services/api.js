import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: { 'Content-Type': 'application/json' },
});

// ─── Resume ────────────────────────────────────────────────────
export const analyzeResume = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/api/resume/analyze', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const matchJob = (session_id, job_description) =>
  api.post('/api/resume/job-match', { session_id, job_description });

export const getResumeHistory = (session_id) =>
  api.get(`/api/resume/history/${session_id}`);

// ─── Interview ─────────────────────────────────────────────────
export const startInterview = (role, experience_level, num_questions = 5) =>
  api.post('/api/interview/start', { role, experience_level, num_questions });

export const evaluateAnswer = (session_id, question, answer, role) =>
  api.post('/api/interview/evaluate', { session_id, question, answer, role });

// ─── Career ────────────────────────────────────────────────────
export const getCareerGuidance = (payload) =>
  api.post('/api/career/guidance', payload);

export default api;

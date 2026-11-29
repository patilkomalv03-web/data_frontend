import axios from 'axios';

// Configured backend URL (falls back to Render deployed backend)
const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://data-backed.onrender.com').replace(/\/+$/, '');

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  timeout: 120000, // 2 minutes for heavy ML tasks
});

export const datasetApi = {
  upload: (formData, onProgress) => api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: onProgress,
  }),
  list: () => api.get('/datasets'),
  get: (id) => api.get(`/dataset/${id}`),
  preview: (id, params) => api.get(`/dataset/${id}/preview`, { params }),
  delete: (id) => api.delete(`/dataset/${id}`),
};

export const understandingApi = {
  get: (id) => api.get(`/data-understanding/${id}`),
  overrideType: (id, data) => api.post(`/data-understanding/${id}/override-type`, data),
};

export const edaApi = {
  overview: (id) => api.get(`/eda/${id}/overview`),
  statistics: (id) => api.get(`/eda/${id}/statistics`),
  correlation: (id, method = 'pearson') => api.get(`/eda/${id}/correlation`, { params: { method } }),
  missingValues: (id) => api.get(`/eda/${id}/missing-values`),
  outliers: (id) => api.get(`/eda/${id}/outliers`),
  distribution: (id, column, bins = 20) => api.get(`/eda/${id}/distribution`, { params: { column, bins } }),
  relationship: (id, x, y, group) => api.get(`/eda/${id}/relationship`, { params: { x, y, group } }),
  datetime: (id, dt_col, num_col) => api.get(`/eda/${id}/datetime`, { params: { dt_col, num_col } }),
};

export const cleaningApi = {
  preview: (id, data) => api.post(`/cleaning/${id}/preview`, data),
  apply: (id, data) => api.post(`/cleaning/${id}/apply`, data),
  undo: (id) => api.post(`/cleaning/${id}/undo`),
  reset: (id) => api.post(`/cleaning/${id}/reset`),
  history: (id) => api.get(`/cleaning/${id}/history`),
};

export const preprocessingApi = {
  configure: (id, data) => api.post(`/preprocessing/${id}/configure`, data),
};

export const featureApi = {
  preview: (id, data) => api.post(`/features/${id}/preview`, data),
  create: (id, data) => api.post(`/features/${id}/create`, data),
};

export const hypothesisApi = {
  generate: (id) => api.post(`/hypothesis/${id}/generate`),
  createCustom: (id, data) => api.post(`/hypothesis/${id}/create-custom`, data),
  recommendTest: (id, data) => api.post(`/hypothesis/${id}/recommend-test`, data),
  run: (id, data) => api.post(`/hypothesis/${id}/run`, data),
  correctPValues: (id, data) => api.post(`/hypothesis/${id}/correct-pvalues`, data),
};

export const mlApi = {
  identifyProblem: (id, data) => api.post(`/ml/${id}/identify-problem`, data),
  catalog: (id, problem_type) => api.get(`/ml/${id}/catalog`, { params: { problem_type } }),
  train: (id, data) => api.post(`/ml/${id}/train`, data),
  models: (id) => api.get(`/ml/${id}/models`),
  evaluation: (id, modelId) => api.get(`/ml/${id}/evaluation/${modelId}`),
  compare: (id) => api.get(`/ml/${id}/compare`),
};

export const aiApi = {
  insights: (id) => api.post(`/ai/${id}/insights`),
  interpretHypothesis: (id, data) => api.post(`/ai/${id}/interpret-hypothesis`, data),
  interpretModel: (id, data) => api.post(`/ai/${id}/interpret-model`, data),
  chat: (id, data) => api.post(`/ai/${id}/chat`, data),
};

export const reportApi = {
  generate: (id, data) => api.post(`/reports/${id}/generate`, data),
  downloadUrl: (id, filename) => `${BASE_URL}/api/reports/${id}/download/${filename}`,
};

export default api;

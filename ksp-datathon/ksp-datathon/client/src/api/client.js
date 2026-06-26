import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || '/api',
  timeout: 10000,
});

export const fetchDashboard    = ()       => api.get('/analytics/dashboard').then(r => r.data);
export const fetchHeatmap      = (params) => api.get('/analytics/heatmap', { params }).then(r => r.data);
export const fetchTrends       = (params) => api.get('/analytics/trends',  { params }).then(r => r.data);
export const fetchNetworkGraph = ()       => api.get('/network/graph').then(r => r.data);
export const fetchPredictions  = ()       => api.get('/predictions/risk').then(r => r.data);
export const fetchAlerts       = ()       => api.get('/alerts').then(r => r.data);
export const fetchCrimes       = (params) => api.get('/crimes', { params }).then(r => r.data);
export const fetchSocioeconomic= ()       => api.get('/socioeconomic').then(r => r.data);
export const fetchMeta         = ()       => api.get('/meta').then(r => r.data);

import axios from 'axios';

const API_BASE = '/api';

export const api = {
  // Analysis Endpoints
  createAnalysis: async (payload) => {
    const res = await axios.post(`${API_BASE}/analysis/create`, payload);
    return res.data;
  },

  getJobStatus: async (jobId) => {
    const res = await axios.get(`${API_BASE}/analysis/${jobId}`);
    return res.data;
  },

  getJobResults: async (jobId) => {
    const res = await axios.get(`${API_BASE}/analysis/${jobId}/results`);
    return res.data;
  },

  retryFailedTiles: async (jobId) => {
    const res = await axios.post(`${API_BASE}/analysis/${jobId}/retry`);
    return res.data;
  },

  runScenario: async (payload) => {
    const res = await axios.post(`${API_BASE}/analysis/scenario`, payload);
    return res.data;
  },

  generateReport: async (payload) => {
    const res = await axios.post(`${API_BASE}/analysis/report`, payload);
    return res.data;
  },

  getEnvironmentalParams: async (lat, lon, dateTime) => {
    const res = await axios.post(`${API_BASE}/analysis/environmental`, {
      latitude: lat,
      longitude: lon,
      date_time: dateTime
    });
    return res.data;
  },

  getSatelliteAnalysis: async (lat, lon) => {
    const res = await axios.post(`${API_BASE}/analysis/satellite`, {
      latitude: lat,
      longitude: lon
    });
    return res.data;
  },

  getStreetViewAnalysis: async (lat, lon) => {
    const res = await axios.post(`${API_BASE}/analysis/streetview`, {
      latitude: lat,
      longitude: lon
    });
    return res.data;
  },

  getHeatIntelligenceReport: async (lat, lon) => {
    const res = await axios.post(`${API_BASE}/analysis/heat_intelligence`, {
      latitude: lat,
      longitude: lon
    });
    return res.data;
  },

  // AI Intelligence Endpoints
  explainHotspot: async (payload) => {
    const res = await axios.post(`${API_BASE}/ai/explain`, payload);
    return res.data;
  },

  recommendInterventions: async (payload) => {
    const res = await axios.post(`${API_BASE}/ai/recommend`, payload);
    return res.data;
  },

  rankZones: async (payload) => {
    const res = await axios.post(`${API_BASE}/ai/rank`, payload);
    return res.data;
  },

  copilotChat: async (payload) => {
    const res = await axios.post(`${API_BASE}/ai/chat`, payload);
    return res.data;
  }
};

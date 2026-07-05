import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const client = axios.create({ baseURL: BASE_URL });

// Attach the JWT (if present) to every outgoing request
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('shelfvue_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const login = (email, password) =>
  client.post('/auth/login', { email, password }).then((res) => res.data);

export const register = (payload) =>
  client.post('/auth/register', payload).then((res) => res.data);

export const getProducts = () => client.get('/products').then((res) => res.data);

export const askAgent = (question) =>
  client.post('/agent/ask', { question }).then((res) => res.data);

export const refreshEsgScores = () =>
  client.post('/agent/esg-score/refresh-all').then((res) => res.data);

export default client;

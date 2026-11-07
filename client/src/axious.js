import axios from 'axios';

const api = axios.create({
  baseURL: 'https://heritage-estates-production.up.railway.app',
  withCredentials: true,
});

export default api;
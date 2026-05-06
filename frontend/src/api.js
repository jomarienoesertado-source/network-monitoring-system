import axios from 'axios';

// Dynamically determine the backend URL
// If a REACT_APP_API_URL is provided in .env, use that.
// Otherwise, assume the backend is on the same host as the frontend, but port 5000.
const baseURL = process.env.REACT_APP_API_URL || 
                `http://${window.location.hostname}:5000/api`;

const API = axios.create({
  baseURL,
});

// Request Interceptor: Add Token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response Interceptor: Handle 401
API.interceptors.response.use((response) => {
  return response;
}, (error) => {
  if (error.response && error.response.status === 401) {
    // Session expired or invalid token
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/'; // Force back to login
  }
  return Promise.reject(error);
});

export default API;

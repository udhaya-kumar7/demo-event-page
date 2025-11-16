import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Toaster } from "react-hot-toast";
import axios from 'axios';
import { getToken } from './utils/fakeAuth';
// Initialize frontend mock for standalone mode
import './mocks/axiosMock';

// Demo mode: Do not rely on cookie-based auth when running frontend-only.
// Instead attach an Authorization header from the demo token when present.
axios.defaults.withCredentials = false;

// Attach Authorization header if demo token exists
axios.interceptors.request.use((config) => {
  try {
    const t = getToken();
    if (t) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${t}`;
    }
  } catch (e) {
    // ignore
  }
  return config;
});
// Determine API base URL:
// 1. If VITE_API_BASE is set and non-empty, use it (production builds on Vercel/Render can set this).
// 2. Otherwise, if running in the browser use the current origin (same-origin deploy where backend serves the frontend).
// 3. Fallback to localhost for local development.
const envApiBase = import.meta.env.VITE_API_BASE;
const API_BASE = envApiBase && envApiBase !== ''
  ? envApiBase
  : (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5000');
axios.defaults.baseURL = API_BASE;

// Keep responses as-is. In demo mode we don't perform cookie refreshes.
axios.interceptors.response.use((response) => response, (error) => Promise.reject(error));
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
     <Toaster position="top-right" reverseOrder={false} />
  </StrictMode>,
)

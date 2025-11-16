import axios from 'axios';
import { events as initialEvents, calendars as initialCalendars } from './data';
import { getUser } from '../utils/fakeAuth';

// In-memory copies persisted to localStorage so created items survive reloads
const STORAGE_EVENTS = 'mock_events_v1';
const STORAGE_CALS = 'mock_calendars_v1';

function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [...fallback];
    return JSON.parse(raw);
  } catch (e) { return [...fallback]; }
}

function saveStored(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ }
}

let events = loadStored(STORAGE_EVENTS, initialEvents);
let calendars = loadStored(STORAGE_CALS, initialCalendars);

function matchUrl(path, pattern) {
  // simple pattern matching for :id at end
  if (pattern.endsWith('/:id')) {
    const base = pattern.replace('/:id', '');
    if (path.startsWith(base + '/')) return { match: true, id: path.slice((base + '/').length) };
    return { match: false };
  }
  return { match: path === pattern };
}

function normalizeUrl(url) {
  // accept absolute URLs or relative paths; return path starting with /api/
  try {
    if (!url) return '';
    if (typeof url !== 'string') return '';
    // if it's an absolute URL, extract pathname + search
    if (url.startsWith('http://') || url.startsWith('https://')) {
      try {
        const u = new URL(url);
        return u.pathname + (u.search || '');
      } catch (e) {
        // fallback
      }
    }
    return url;
  } catch (e) { return url; }
}

async function handleRequest(method, url, data, config) {
  const u = normalizeUrl(url).split('?')[0];
  console.log(`[mock] ${method.toUpperCase()} ${url}`, { path: u, data });
  // Events list
  if (u === '/api/events' && method === 'get') {
    return { status: 200, data: events };
  }

  // Events by calendar
  const calMatch = matchUrl(u, '/api/events/calendar/:id');
  if (calMatch.match && method === 'get') {
    const list = events.filter(e => e.calendarId === calMatch.id);
    return { status: 200, data: list };
  }

  // Event subscribe status
  if (u.startsWith('/api/events/subscription-status') && method === 'get') {
    return { status: 200, data: { subscribed: false } };
  }

  if (u === '/api/events/subscribe' && method === 'post') {
    return { status: 200, data: { message: 'Subscribed (demo)' } };
  }

  if (u === '/api/events' && method === 'post') {
    const id = `evt_${Date.now()}`;
    const newEvent = { _id: id, createdAt: new Date().toISOString(), ...data };
    events.push(newEvent);
    saveStored(STORAGE_EVENTS, events);
    return { status: 201, data: newEvent };
  }

  // Create calendar
  if (u === '/api/calendars' && method === 'post') {
    const id = `cal_${Date.now()}`;
    const newCal = { _id: id, createdAt: new Date().toISOString(), ...data, createdBy: (getUser() || { id: 'demo_user_1', email: 'demo@local' }) };
    calendars.push(newCal);
    saveStored(STORAGE_CALS, calendars);
    return { status: 201, data: newCal };
  }

  // Calendars
  if (u === '/api/calendars' && method === 'get') {
    return { status: 200, data: calendars };
  }

  if (u === '/api/calendars/user/list' && method === 'get') {
    const user = getUser();
    if (!user) return { status: 401, data: [] };
    const my = calendars.filter(c => (c.createdBy && (c.createdBy._id === user.id || c.createdBy.email === user.email)));
    return { status: 200, data: my };
  }

  const calIdMatch = matchUrl(u, '/api/calendars/:id');
  if (calIdMatch.match && method === 'get') {
    const cal = calendars.find(c => c._id === calIdMatch.id);
    if (!cal) return { status: 404, data: { message: 'Not found' } };
    return { status: 200, data: cal };
  }

  if (calIdMatch.match && method === 'delete') {
    const idx = calendars.findIndex(c => c._id === calIdMatch.id);
    if (idx === -1) return { status: 404, data: { message: 'Not found' } };
    calendars.splice(idx, 1);
    return { status: 200, data: { message: 'Deleted' } };
  }

  // Auth endpoints (basic)
  if (u === '/api/auth/me' && method === 'get') {
    const user = getUser();
    if (user) return { status: 200, data: { user } };
    return { status: 401, data: { message: 'Not authenticated' } };
  }

  if (u === '/api/auth/login' && method === 'post') {
    const user = getUser();
    if (user) return { status: 200, data: { user } };
    return { status: 401, data: { message: 'Invalid credentials' } };
  }

  if (u === '/api/auth/signup' && method === 'post') {
    const user = getUser();
    if (user) return { status: 200, data: { user } };
    return { status: 201, data: {} };
  }

  // Fallback: not handled
  return { status: 404, data: { message: 'Mock: route not implemented ' + method + ' ' + url } };
}

// Monkeypatch axios methods
const originalGet = axios.get.bind(axios);
const originalPost = axios.post.bind(axios);
const originalDelete = axios.delete.bind(axios);
const originalPut = axios.put ? axios.put.bind(axios) : null;

axios.get = async function (url, config) {
  try {
    if (typeof url === 'string' && url.startsWith('/api/')) {
      const res = await handleRequest('get', url, null, config);
      return { status: res.status, data: res.data };
    }
    return originalGet(url, config);
  } catch (e) { return Promise.reject(e); }
};

axios.post = async function (url, data, config) {
  try {
    if (typeof url === 'string' && url.startsWith('/api/')) {
      const res = await handleRequest('post', url, data, config);
      return { status: res.status, data: res.data };
    }
    return originalPost(url, data, config);
  } catch (e) { return Promise.reject(e); }
};

axios.delete = async function (url, config) {
  try {
    if (typeof url === 'string' && url.startsWith('/api/')) {
      const res = await handleRequest('delete', url, null, config);
      return { status: res.status, data: res.data };
    }
    return originalDelete(url, config);
  } catch (e) { return Promise.reject(e); }
};

if (originalPut) {
  axios.put = async function (url, data, config) {
    try {
      if (typeof url === 'string' && url.startsWith('/api/')) {
        const res = await handleRequest('put', url, data, config);
        return { status: res.status, data: res.data };
      }
      return originalPut(url, data, config);
    } catch (e) { return Promise.reject(e); }
  };
}

console.log('Axios mock initialized for /api/* routes (frontend-only demo)');

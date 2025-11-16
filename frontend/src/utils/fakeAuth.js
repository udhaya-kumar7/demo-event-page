// Simple demo-only authentication utility.
// NOT FOR PRODUCTION. Stores users and current session in localStorage.

const USERS_KEY = 'demo_users';
const TOKEN_KEY = 'demo_token';
const USER_KEY = 'demo_user';

function _loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  } catch (e) {
    return [];
  }
}

function _saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function _createToken(payload) {
  return btoa(JSON.stringify({ ...payload, iat: Date.now() }));
}

export async function signup(email, password) {
  const users = _loadUsers();
  const exists = users.find(u => u.email === email.toLowerCase());
  if (exists) throw new Error('Email already in use');
  const user = { id: `u_${Date.now()}`, email: email.toLowerCase(), password };
  users.push(user);
  _saveUsers(users);
  const token = _createToken({ sub: user.id });
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify({ id: user.id, email: user.email }));
  return { user: { id: user.id, email: user.email }, token };
}

export async function login(email, password) {
  const users = _loadUsers();
  const found = users.find(u => u.email === email.toLowerCase() && u.password === password);
  if (!found) throw new Error('Invalid credentials (demo)');
  const token = _createToken({ sub: found.id });
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify({ id: found.id, email: found.email }));
  return { user: { id: found.id, email: found.email }, token };
}

export async function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  return true;
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch (e) {
    return null;
  }
}

export function isAuthenticated() {
  return !!getToken();
}

export function getUserResponseShape() {
  const u = getUser();
  if (!u) return null;
  return { user: u };
}

export default { signup, login, logout, getToken, getUser, isAuthenticated, getUserResponseShape };

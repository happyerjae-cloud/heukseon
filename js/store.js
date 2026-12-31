// Demo accounts and reservations. There is no server: everything stays in this browser.
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

export const currentUser = () => {
  const id = read('heukseon:user', null);
  const account = id && read('heukseon:accounts', {})[id];
  return account ? { id, name: account.name } : null;
};

// Passwords are never stored as typed. crypto.subtle only exists on https and localhost.
async function digest(text) {
  if (!crypto.subtle) return String([...text].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0, 2166136261));
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function signUp(id, name, password) {
  const accounts = read('heukseon:accounts', {});
  if (Object.hasOwn(accounts, id)) return false;
  const salt = String(Math.random()).slice(2);
  accounts[id] = { name, salt, hash: await digest(salt + password) };
  write('heukseon:accounts', accounts);
  write('heukseon:user', id);
  return true;
}

export async function logIn(id, password) {
  const accounts = read('heukseon:accounts', {});
  if (!Object.hasOwn(accounts, id) || accounts[id].hash !== await digest(accounts[id].salt + password)) return false;
  write('heukseon:user', id);
  return true;
}

export const reservations = () => read('heukseon:reservations', []).filter((r) => r.user === currentUser()?.id);

// seats taken for one class at one date and time, by every account in this browser
export const seatsTaken = (course, date, time) => read('heukseon:reservations', [])
  .filter((r) => r.course === course && r.date === date && r.time === time)
  .reduce((sum, r) => sum + (r.people || 1), 0);

export function reserve(course, date, time, people, paid = false) {
  const all = read('heukseon:reservations', []);
  const reservation = { number: `HS-${Date.now().toString(36).toUpperCase()}`, user: currentUser().id, course, date, time, people, paid };
  write('heukseon:reservations', [...all, reservation]);
  return reservation;
}

// a pretend payment: only marks the reservation
export const pay = (number) => write('heukseon:reservations',
  read('heukseon:reservations', []).map((r) => (r.number === number && r.user === currentUser()?.id ? { ...r, paid: true } : r)));

// moves one of the visitor's own reservations to another day or hour
export const reschedule = (number, date, time) => write('heukseon:reservations',
  read('heukseon:reservations', []).map((r) => (r.number === number && r.user === currentUser()?.id ? { ...r, date, time } : r)));

export const cancel = (number) => write('heukseon:reservations',
  read('heukseon:reservations', []).filter((r) => !(r.number === number && r.user === currentUser()?.id)));

export const dayLabel = (date) => new Date(`${date}T00:00`)
  .toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });

export const today = () => {
  const now = new Date();
  return new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

// whether a class hour is already behind us: an earlier day, or today at or after its start
const startHour = { '오전 11시': 11, '오후 3시': 15, '오후 7시': 19 };
export const hasPassed = (date, time) => date < today() || (date === today() && new Date().getHours() >= startHour[time]);

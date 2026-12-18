export const AVATAR_COLORS = ['#0E9F9A', '#2F6FED', '#7C5CFC', '#D6336C', '#E8590C', '#F08C00', '#2B8A3E', '#0A2540'];

export const fmt = (iso) =>
  new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export const isOverdue = (t) => !t.completed && t.dueDate && new Date(t.dueDate) < new Date();

// Open tasks first, then by due date; tasks without a due date go last.
export const sortByDue = (a, b) =>
  (a.completed - b.completed) ||
  (a.dueDate && b.dueDate ? new Date(a.dueDate) - new Date(b.dueDate) : a.dueDate ? -1 : b.dueDate ? 1 : 0);

export const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

// Local yyyy-mm-dd key
export const dayKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const toLocalInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || '?';

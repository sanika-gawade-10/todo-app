import { api } from './api.js';

// Shared task actions. `reload` refreshes the page's data afterwards.
export function useTaskActions(reload, onError = () => {}) {
  const run = async (fn) => {
    try { await fn(); await reload(); } catch (e) { onError(e.message); }
  };
  return {
    toggle: (t) => run(() => api(`/tasks/${t._id}/complete`, { method: 'PATCH', body: { completed: !t.completed } })),
    remove: (t) => window.confirm(`Delete "${t.title}"? This can't be undone.`) && run(() => api(`/tasks/${t._id}`, { method: 'DELETE' })),
    // Throws so the modal can show the error
    save: async (modal, data) => {
      if (modal._id) await api(`/tasks/${modal._id}`, { method: 'PUT', body: data });
      else await api('/tasks', { method: 'POST', body: data });
      await reload();
    },
  };
}

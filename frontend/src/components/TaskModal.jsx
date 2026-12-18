import { useState } from 'react';
import { toLocalInput } from '../utils.js';

// `task` is an existing task (has _id) or a preset like { dueDate } for a new one.
export default function TaskModal({ task, onClose, onSave }) {
  const editing = !!task?._id;
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'medium',
    dueDate: toLocalInput(task?.dueDate),
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const quick = (days) => {
    const d = new Date(); d.setDate(d.getDate() + days); d.setHours(18, 0, 0, 0);
    setForm({ ...form, dueDate: toLocalInput(d.toISOString()) });
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await onSave({ ...form, dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null }); }
    catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={submit} role="dialog" aria-modal="true" aria-label={editing ? 'Edit task' : 'New task'}>
        <h2>{editing ? 'Edit task' : 'New task'}</h2>
        <label>Title<input value={form.title} onChange={set('title')} maxLength={120} required autoFocus /></label>
        <label>Description<textarea rows={3} value={form.description} onChange={set('description')} maxLength={1000} /></label>
        <div className="seg" role="radiogroup" aria-label="Priority">
          {['low', 'medium', 'high'].map((p) => (
            <button type="button" key={p} role="radio" aria-checked={form.priority === p}
              className={`${p} ${form.priority === p ? 'on' : ''}`} onClick={() => setForm({ ...form, priority: p })}>{p}</button>
          ))}
        </div>
        <label>Due date and time<input type="datetime-local" value={form.dueDate} onChange={set('dueDate')} /></label>
        <div className="quick">
          <button type="button" onClick={() => quick(0)}>Today 6 pm</button>
          <button type="button" onClick={() => quick(1)}>Tomorrow</button>
          <button type="button" onClick={() => quick(7)}>Next week</button>
          {form.dueDate && <button type="button" onClick={() => setForm({ ...form, dueDate: '' })}>No date</button>}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{editing ? 'Save changes' : 'Add task'}</button>
        </div>
      </form>
    </div>
  );
}

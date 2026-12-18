import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { dayKey, sortByDue } from '../utils.js';
import { useTaskActions } from '../useTaskActions.js';
import TaskCard from '../components/TaskCard.jsx';
import TaskModal from '../components/TaskModal.jsx';
import Icon from '../components/Icon.jsx';

const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Calendar() {
  const now = new Date();
  const [cursor, setCursor] = useState(new Date(now.getFullYear(), now.getMonth(), 1));
  const [selected, setSelected] = useState(dayKey(now));
  const [tasks, setTasks] = useState([]);
  const [modal, setModal] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try { setTasks(await api('/tasks')); setError(''); } catch (e) { setError(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const act = useTaskActions(load, setError);

  const byDay = useMemo(() => {
    const m = {};
    tasks.forEach((t) => { if (t.dueDate) (m[dayKey(new Date(t.dueDate))] ||= []).push(t); });
    return m;
  }, [tasks]);

  const y = cursor.getFullYear(), mo = cursor.getMonth();
  const cells = [...Array(cursor.getDay()).fill(null), ...Array.from({ length: new Date(y, mo + 1, 0).getDate() }, (_, i) => i + 1)];
  const shift = (n) => setCursor(new Date(y, mo + n, 1));
  const dayTasks = (byDay[selected] || []).slice().sort(sortByDue);
  const [sy, sm, sd] = selected.split('-').map(Number);
  const selectedLabel = new Date(sy, sm - 1, sd).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <>
      <div className="page-head">
        <div><h1>Calendar</h1><p>See what is due when. Pick a day to review or plan it.</p></div>
        <button className="btn primary" onClick={() => setModal({ dueDate: new Date(sy, sm - 1, sd, 18, 0).toISOString() })}>
          <Icon name="plus" size={16} /> Add to {sd} {new Date(sy, sm - 1, 1).toLocaleDateString(undefined, { month: 'short' })}
        </button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}

      <div className="cal-layout">
        <section className="card cal">
          <div className="cal-head">
            <button className="icon-btn" onClick={() => shift(-1)} aria-label="Previous month"><Icon name="left" /></button>
            <h2>{cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>
            <button className="icon-btn" onClick={() => shift(1)} aria-label="Next month"><Icon name="right" /></button>
            <button className="btn ghost sm" onClick={() => { setCursor(new Date(now.getFullYear(), now.getMonth(), 1)); setSelected(dayKey(now)); }}>Today</button>
          </div>
          <div className="cal-grid">
            {WEEK.map((w) => <div key={w} className="wd">{w}</div>)}
            {cells.map((d, i) => {
              if (!d) return <div key={`b${i}`} />;
              const key = dayKey(new Date(y, mo, d));
              const list = byDay[key] || [];
              return (
                <button key={key} className={`day ${key === selected ? 'sel' : ''} ${key === dayKey(now) ? 'today' : ''}`} onClick={() => setSelected(key)}
                  aria-label={`${d} ${cursor.toLocaleDateString(undefined, { month: 'long' })}, ${list.length} tasks`}>
                  <span className="num">{d}</span>
                  <span className="dots">
                    {list.slice(0, 3).map((t) => <i key={t._id} className={`${t.priority} ${t.completed ? 'done' : ''}`} />)}
                    {list.length > 3 && <small>+{list.length - 3}</small>}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="card">
          <div className="card-head"><h3>{selectedLabel}</h3></div>
          {dayTasks.length === 0 ? (
            <div className="empty small"><h3>Free day</h3><p>No tasks are due on this date.</p></div>
          ) : (
            <ul className="tasks">{dayTasks.map((t) => <TaskCard key={t._id} task={t} compact onToggle={act.toggle} onEdit={setModal} onDelete={act.remove} />)}</ul>
          )}
        </section>
      </div>
      {modal && <TaskModal task={modal} onClose={() => setModal(null)} onSave={async (d) => { await act.save(modal, d); setModal(null); }} />}
    </>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { greeting, sortByDue, dayKey } from '../utils.js';
import { useTaskActions } from '../useTaskActions.js';
import TaskCard from '../components/TaskCard.jsx';
import TaskModal from '../components/TaskModal.jsx';
import FocusTimer from '../components/FocusTimer.jsx';
import Icon from '../components/Icon.jsx';

const STATS = [
  { key: 'pending', label: 'Pending', icon: 'tasks', to: '/tasks', tone: 'teal' },
  { key: 'upcoming', label: 'Upcoming', icon: 'clock', to: '/upcoming', tone: 'sky' },
  { key: 'overdue', label: 'Overdue', icon: 'alert', to: '/overdue', tone: 'coral' },
  { key: 'completed', label: 'Completed', icon: 'done', to: '/completed', tone: 'green' },
];

function Ring({ value, goal }) {
  const r = 52, c = 2 * Math.PI * r, pct = Math.min(1, value / goal);
  return (
    <div className="ring" role="img" aria-label={`${value} of ${goal} tasks completed today`}>
      <svg viewBox="0 0 120 120" width="150" height="150">
        <circle cx="60" cy="60" r={r} className="ring-bg" />
        <circle cx="60" cy="60" r={r} className="ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} transform="rotate(-90 60 60)" />
      </svg>
      <div className="ring-label"><strong>{value}</strong><span>of {goal} today</span></div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState([]);
  const [modal, setModal] = useState(null);
  const [quick, setQuick] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [s, p] = await Promise.all([
        api(`/tasks/stats?tz=${new Date().getTimezoneOffset()}`),
        api('/tasks?status=pending'),
      ]);
      setStats(s); setPending(p.sort(sortByDue)); setError('');
    } catch (e) { setError(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const act = useTaskActions(load, setError);

  const quickAdd = async (e) => {
    e.preventDefault();
    if (!quick.trim()) return;
    try { await api('/tasks', { method: 'POST', body: { title: quick.trim() } }); setQuick(''); load(); }
    catch (err) { setError(err.message); }
  };

  const today = dayKey(new Date());
  const dueToday = pending.filter((t) => t.dueDate && dayKey(new Date(t.dueDate)) === today).length;
  const goal = user.dailyGoal || 3;
  const max = Math.max(goal, ...(stats?.week.map((d) => d.count) || [1]));

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>{greeting()}, {user.name.split(' ')[0]}.</h1>
          <p>
            {!stats ? 'Loading your day…' : stats.overdue > 0
              ? `${stats.overdue} overdue and ${dueToday} due today. Start with the oldest one.`
              : dueToday > 0 ? `${dueToday} task${dueToday > 1 ? 's' : ''} due today. You're on top of everything else.`
              : stats.pending > 0 ? 'Nothing due today. A good moment to get ahead.' : 'Your list is clear. Add something new when you are ready.'}
          </p>
          <div className="hero-actions">
            <button className="btn coral" onClick={() => setModal({})}><Icon name="plus" size={16} /> New task</button>
            {stats && <span className="streak"><Icon name="zap" size={16} /> {stats.streak}-day streak</span>}
          </div>
        </div>
        <Ring value={stats?.completedToday || 0} goal={goal} />
      </section>

      {error && <p className="error" role="alert">{error}</p>}

      <div className="stat-grid">
        {STATS.map((s) => (
          <Link key={s.key} to={s.to} className={`stat ${s.tone}`}>
            <span className="stat-icon"><Icon name={s.icon} /></span>
            <strong>{stats ? stats[s.key] : '–'}</strong>
            <span>{s.label}{s.key === 'upcoming' ? ' · 7 days' : ''}</span>
          </Link>
        ))}
      </div>

      <div className="two-col">
        <section className="card">
          <div className="card-head"><h3>Up next</h3><Link to="/tasks" className="link">View all</Link></div>
          <form className="quick-add" onSubmit={quickAdd}>
            <input value={quick} onChange={(e) => setQuick(e.target.value)} placeholder="Add a task and press Enter" maxLength={120} aria-label="Quick add task" />
          </form>
          {pending.length === 0 ? (
            <div className="empty small"><h3>All clear</h3><p>Nothing pending right now.</p></div>
          ) : (
            <ul className="tasks">
              {pending.slice(0, 5).map((t) => <TaskCard key={t._id} task={t} compact onToggle={act.toggle} onEdit={setModal} onDelete={act.remove} />)}
            </ul>
          )}
        </section>

        <div className="stack">
          <FocusTimer tasks={pending} userId={user.id} />
          <section className="card">
            <div className="card-head"><h3>Last 7 days</h3><span className="muted-sm">tasks completed</span></div>
            <div className="chart">
              {(stats?.week || []).map((d, i, arr) => (
                <div key={d.date} className={`col ${i === arr.length - 1 ? 'today' : ''}`}>
                  <span className="n">{d.count}</span>
                  <span className="bar-v" style={{ height: `${Math.max(6, (d.count / max) * 100)}%` }} />
                  <span className="d">{new Date(d.date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short' })}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {modal && <TaskModal task={modal} onClose={() => setModal(null)} onSave={async (d) => { await act.save(modal, d); setModal(null); }} />}
    </>
  );
}

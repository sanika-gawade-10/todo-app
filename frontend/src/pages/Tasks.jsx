import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { sortByDue } from '../utils.js';
import { useTaskActions } from '../useTaskActions.js';
import TaskCard from '../components/TaskCard.jsx';
import TaskModal from '../components/TaskModal.jsx';
import Icon from '../components/Icon.jsx';

const TABS = [['all', 'All'], ['pending', 'Pending'], ['completed', 'Completed']];

export default function Tasks({ view, title, subtitle }) {
  const [tab, setTab] = useState('all');
  const [priority, setPriority] = useState('');
  const [sort, setSort] = useState('due');
  const [q, setQ] = useState('');
  const [tasks, setTasks] = useState([]);
  const [modal, setModal] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const status = view === 'all' ? tab : view;

  const load = useCallback(async () => {
    try {
      const p = new URLSearchParams();
      if (status !== 'all') p.set('status', status);
      if (priority) p.set('priority', priority);
      if (q.trim()) p.set('q', q.trim());
      const list = await api(`/tasks?${p}`);
      setTasks(sort === 'due' ? list.sort(sortByDue) : list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      setError('');
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [status, priority, q, sort]);

  useEffect(() => {
    const t = setTimeout(load, q ? 250 : 0); // debounce typing
    return () => clearTimeout(t);
  }, [load, q]);

  const act = useTaskActions(load, setError);
  const filtering = q || priority;

  return (
    <>
      <div className="page-head">
        <div><h1>{title}</h1><p>{subtitle}</p></div>
        <button className="btn primary" onClick={() => setModal({})}><Icon name="plus" size={16} /> New task</button>
      </div>

      {view === 'all' && (
        <div className="tabs" role="tablist">
          {TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
        </div>
      )}

      <div className="toolbar">
        <label className="search"><Icon name="search" size={18} />
          <input type="search" placeholder="Search title or description" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search tasks" />
        </label>
        <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority">
          <option value="">Any priority</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="due">Sort: due date</option><option value="created">Sort: newest</option>
        </select>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {loading ? <p className="muted">Loading tasks…</p> : tasks.length === 0 ? (
        <div className="empty">
          <h3>{filtering ? 'No tasks match these filters' : 'Nothing here yet'}</h3>
          <p>{filtering ? 'Clear the search or priority filter to see more.' : 'Add a task to fill this lane.'}</p>
        </div>
      ) : (
        <>
          <p className="count-line">{tasks.length} task{tasks.length === 1 ? '' : 's'}</p>
          <ul className="tasks">
            {tasks.map((t) => <TaskCard key={t._id} task={t} onToggle={act.toggle} onEdit={setModal} onDelete={act.remove} />)}
          </ul>
        </>
      )}
      {modal && <TaskModal task={modal} onClose={() => setModal(null)} onSave={async (d) => { await act.save(modal, d); setModal(null); }} />}
    </>
  );
}

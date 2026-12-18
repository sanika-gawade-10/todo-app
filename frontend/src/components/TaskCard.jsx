import { fmt, isOverdue } from '../utils.js';
import Icon from './Icon.jsx';

export default function TaskCard({ task: t, onToggle, onEdit, onDelete, compact }) {
  const late = isOverdue(t);
  return (
    <li className={`task ${t.priority} ${t.completed ? 'done' : ''} ${late ? 'late' : ''}`}>
      <button className="check" onClick={() => onToggle(t)} aria-pressed={t.completed}
        aria-label={t.completed ? `Reopen ${t.title}` : `Complete ${t.title}`}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
      </button>
      <div className="body">
        <h3>{t.title}</h3>
        {!compact && t.description && <p>{t.description}</p>}
        <div className="meta">
          <span className={`pill ${t.priority}`}>{t.priority}</span>
          {t.dueDate && <span className={late ? 'late-text' : ''}>{late ? 'Overdue · ' : 'Due '}{fmt(t.dueDate)}</span>}
          {t.completed && t.completedAt && <span>Done {fmt(t.completedAt)}</span>}
        </div>
      </div>
      <div className="row-actions">
        <button className="icon-btn" onClick={() => onEdit(t)} aria-label={`Edit ${t.title}`}><Icon name="edit" size={17} /></button>
        <button className="icon-btn danger" onClick={() => onDelete(t)} aria-label={`Delete ${t.title}`}><Icon name="trash" size={17} /></button>
      </div>
    </li>
  );
}

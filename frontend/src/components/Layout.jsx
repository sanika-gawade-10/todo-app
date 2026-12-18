import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import Avatar from './Avatar.jsx';
import Icon from './Icon.jsx';

const WORKSPACE = [
  { to: '/', label: 'Dashboard', icon: 'grid', end: true },
  { to: '/tasks', label: 'All tasks', icon: 'tasks' },
  { to: '/calendar', label: 'Calendar', icon: 'calendar' },
  { to: '/profile', label: 'Profile', icon: 'user' },
];
const VIEWS = [
  { to: '/upcoming', label: 'Upcoming', icon: 'clock' },
  { to: '/overdue', label: 'Overdue', icon: 'alert' },
  { to: '/completed', label: 'Completed', icon: 'done' },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  useLocation(); // re-render on navigation

  const Item = ({ to, label, icon, end }) => (
    <NavLink to={to} end={end} className="nav-item" onClick={() => setOpen(false)}>
      <Icon name={icon} /> <span>{label}</span>
    </NavLink>
  );

  return (
    <div className="app">
      <header className="mobilebar">
        <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Icon name="menu" /></button>
        <strong className="brand-sm">Tasklane</strong>
        <Avatar user={user} size={32} />
      </header>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">Tasklane<span>calm focus, clear lanes</span></div>

        <nav aria-label="Workspace">
          <p className="group">Workspace</p>
          {WORKSPACE.map((i) => <Item key={i.to} {...i} />)}
        </nav>
        <nav aria-label="Task views">
          <p className="group">Task views</p>
          {VIEWS.map((i) => <Item key={i.to} {...i} />)}
        </nav>

        <div className="side-foot">
          <div className="me">
            <Avatar user={user} size={38} />
            <div><strong>{user.name}</strong><small>{user.title || user.email}</small></div>
          </div>
          <button className="nav-item logout" onClick={logout}><Icon name="logout" /> <span>Log out</span></button>
        </div>
      </aside>

      <main className="content">{children}</main>
    </div>
  );
}

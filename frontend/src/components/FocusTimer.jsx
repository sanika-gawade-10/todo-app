import { useEffect, useRef, useState } from 'react';
import { dayKey } from '../utils.js';
import Icon from './Icon.jsx';

const BREAK_MIN = 5;
const beep = () => {
  try {
    const c = new (window.AudioContext || window.webkitAudioContext)();
    const o = c.createOscillator(); o.frequency.value = 660; o.connect(c.destination); o.start();
    setTimeout(() => { o.stop(); c.close(); }, 350);
  } catch { /* sound is optional */ }
};

export default function FocusTimer({ tasks, userId }) {
  const key = `sessions:${userId}:${dayKey(new Date())}`;
  const readSessions = () => { try { return Number(localStorage.getItem(key)) || 0; } catch { return 0; } };

  const [focusMin, setFocusMin] = useState(25);
  const [mode, setMode] = useState('focus');
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [taskId, setTaskId] = useState('');
  const [sessions, setSessions] = useState(readSessions);
  const endRef = useRef(0);

  const seconds = (m, f) => (m === 'focus' ? f : BREAK_MIN) * 60;
  const total = seconds(mode, focusMin);

  useEffect(() => {
    if (!running) return;
    endRef.current = Date.now() + left * 1000;
    const id = setInterval(() => {
      const r = Math.max(0, Math.round((endRef.current - Date.now()) / 1000));
      setLeft(r);
      if (r === 0) {
        clearInterval(id); setRunning(false); beep();
        if (mode === 'focus') {
          const n = readSessions() + 1;
          try { localStorage.setItem(key, String(n)); } catch { /* ignore */ }
          setSessions(n); setMode('break'); setLeft(BREAK_MIN * 60);
        } else { setMode('focus'); setLeft(focusMin * 60); }
      }
    }, 500);
    return () => clearInterval(id);
    // eslint-disable-next-line
  }, [running]);

  useEffect(() => {
    document.title = running ? `${fmtTime(left)} · Tasklane` : 'Tasklane – personal to-do';
    return () => { document.title = 'Tasklane – personal to-do'; };
  }, [running, left]);

  const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const switchMode = (m) => { setRunning(false); setMode(m); setLeft(seconds(m, focusMin)); };
  const pickLength = (v) => { const f = Number(v); setFocusMin(f); setRunning(false); if (mode === 'focus') setLeft(f * 60); };
  const current = tasks.find((t) => t._id === taskId);

  return (
    <section className={`card focus ${mode}`} aria-label="Focus timer">
      <div className="card-head">
        <h3>Focus timer</h3>
        <div className="seg small">
          <button className={mode === 'focus' ? 'on' : ''} onClick={() => switchMode('focus')}>Focus</button>
          <button className={mode === 'break' ? 'on' : ''} onClick={() => switchMode('break')}>Break</button>
        </div>
      </div>
      <div className="clock" role="timer" aria-live="off">{fmtTime(left)}</div>
      <div className="bar"><span style={{ width: `${((total - left) / total) * 100}%` }} /></div>
      <p className="focus-on">{mode === 'break' ? 'Stretch, sip some water.' : current ? <>Working on <strong>{current.title}</strong></> : 'Pick a task to work on'}</p>
      <div className="focus-controls">
        <select value={taskId} onChange={(e) => setTaskId(e.target.value)} aria-label="Task to focus on">
          <option value="">No task selected</option>
          {tasks.map((t) => <option key={t._id} value={t._id}>{t.title}</option>)}
        </select>
        <select value={focusMin} onChange={(e) => pickLength(e.target.value)} aria-label="Focus length">
          {[15, 25, 45].map((m) => <option key={m} value={m}>{m} min</option>)}
        </select>
      </div>
      <div className="timer-actions">
        <button className="btn primary" onClick={() => setRunning(!running)}>
          <Icon name={running ? 'pause' : 'play'} size={16} /> {running ? 'Pause' : 'Start'}
        </button>
        <button className="btn ghost" onClick={() => { setRunning(false); setLeft(total); }}><Icon name="reset" size={16} /> Reset</button>
        <span className="sessions">{sessions} session{sessions === 1 ? '' : 's'} today</span>
      </div>
    </section>
  );
}

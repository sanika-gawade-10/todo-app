import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { AVATAR_COLORS } from '../utils.js';
import Avatar from '../components/Avatar.jsx';
import Icon from '../components/Icon.jsx';

const Msg = ({ m }) => (m ? <p className={m.ok ? 'ok' : 'error'} role="status">{m.text}</p> : null);

function strength(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return s; // 0-4
}
const LEVELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user.name, email: user.email, phone: user.phone || '', title: user.title || '',
    location: user.location || '', bio: user.bio || '', avatarColor: user.avatarColor, dailyGoal: user.dailyGoal || 3,
  });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [show, setShow] = useState(false);
  const [m1, setM1] = useState(null);
  const [m2, setM2] = useState(null);
  const [stats, setStats] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => { api(`/tasks/stats?tz=${new Date().getTimezoneOffset()}`).then(setStats).catch(() => {}); }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    try { setUser(await api('/profile', { method: 'PUT', body: form })); setM1({ ok: true, text: 'Profile saved' }); }
    catch (err) { setM1({ text: err.message }); }
  };
  const savePw = async (e) => {
    e.preventDefault();
    try {
      await api('/profile/password', { method: 'PUT', body: pw });
      setPw({ currentPassword: '', newPassword: '' }); setM2({ ok: true, text: 'Password changed' });
    } catch (err) { setM2({ text: err.message }); }
  };

  const preview = { ...user, name: form.name, avatarColor: form.avatarColor };
  const lvl = strength(pw.newPassword);
  const since = new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <>
      <section className="profile-hero">
        <div className="cover" style={{ '--c': form.avatarColor }} />
        <div className="who-row">
          <Avatar user={preview} size={96} />
          <div className="who-text">
            <h1>{form.name || 'Your name'}</h1>
            <p>{[form.title, form.location].filter(Boolean).join(' · ') || 'Add a title and location below'}</p>
            <small>Member since {since}</small>
          </div>
        </div>
        {form.bio && <p className="bio">{form.bio}</p>}
        <div className="mini-stats">
          <div><strong>{stats?.total ?? '–'}</strong><span>Tasks created</span></div>
          <div><strong>{stats?.completed ?? '–'}</strong><span>Completed</span></div>
          <div><strong>{stats ? `${stats.rate}%` : '–'}</strong><span>Completion rate</span></div>
          <div><strong>{stats?.streak ?? '–'}</strong><span>Day streak</span></div>
        </div>
      </section>

      <div className="profile-grid">
        <form className="card form" onSubmit={saveProfile}>
          <h3>Personal details</h3>
          <div className="row">
            <label>Name<input value={form.name} onChange={set('name')} required /></label>
            <label>Job title<input value={form.title} onChange={set('title')} maxLength={60} placeholder="e.g. Student, Designer" /></label>
          </div>
          <div className="row">
            <label>Email<input type="email" value={form.email} onChange={set('email')} required /></label>
            <label>Phone<input value={form.phone} onChange={set('phone')} /></label>
          </div>
          <label>Location<input value={form.location} onChange={set('location')} maxLength={60} placeholder="City, country" /></label>
          <label>About you<textarea rows={3} maxLength={200} value={form.bio} onChange={set('bio')} /><small>{form.bio.length}/200</small></label>

          <h3>Preferences</h3>
          <div className="field">
            <span className="lbl">Avatar colour</span>
            <div className="swatches">
              {AVATAR_COLORS.map((c) => (
                <button type="button" key={c} style={{ background: c }} className={form.avatarColor === c ? 'on' : ''}
                  onClick={() => setForm({ ...form, avatarColor: c })} aria-label={`Use colour ${c}`} aria-pressed={form.avatarColor === c} />
              ))}
            </div>
          </div>
          <label>Daily goal: {form.dailyGoal} task{form.dailyGoal > 1 ? 's' : ''} a day
            <input type="range" min="1" max="10" value={form.dailyGoal} onChange={(e) => setForm({ ...form, dailyGoal: Number(e.target.value) })} />
            <small>Drives the progress ring on your dashboard.</small>
          </label>
          <Msg m={m1} />
          <button className="btn primary">Save profile</button>
        </form>

        <form className="card form" onSubmit={savePw}>
          <h3>Change password</h3>
          <label>Current password<input type={show ? 'text' : 'password'} value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required autoComplete="current-password" /></label>
          <label>New password<input type={show ? 'text' : 'password'} minLength={8} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required autoComplete="new-password" /></label>
          {pw.newPassword && (
            <div className={`meter lvl${lvl}`} aria-live="polite"><span><i /><i /><i /><i /></span><small>{LEVELS[lvl]}</small></div>
          )}
          <button type="button" className="btn ghost sm" onClick={() => setShow(!show)}><Icon name="eye" size={16} /> {show ? 'Hide' : 'Show'} passwords</button>
          <Msg m={m2} />
          <button className="btn primary">Update password</button>
        </form>
      </div>
    </>
  );
}

import { initials } from '../utils.js';

export default function Avatar({ user, size = 40 }) {
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.38, background: user.avatarColor || '#0E9F9A' }}>
      {initials(user.name)}
    </span>
  );
}

const router = require('express').Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/', (req, res) => res.json(req.user.toSafe()));

router.put('/', async (req, res, next) => {
  try {
    const { name, email, phone, bio, title, location, avatarColor, dailyGoal } = req.body;
    if (name !== undefined) {
      if (!name.trim()) return res.status(400).json({ message: 'Name is required' });
      req.user.name = name;
    }
    if (email !== undefined && email.toLowerCase() !== req.user.email) {
      if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address' });
      if (await User.findOne({ email: email.toLowerCase() }))
        return res.status(409).json({ message: 'That email is already in use' });
      req.user.email = email;
    }
    if (phone !== undefined) req.user.phone = phone;
    if (bio !== undefined) req.user.bio = bio;
    if (title !== undefined) req.user.title = title;
    if (location !== undefined) req.user.location = location;
    if (avatarColor !== undefined) {
      if (!/^#[0-9a-f]{6}$/i.test(avatarColor)) return res.status(400).json({ message: 'Invalid avatar colour' });
      req.user.avatarColor = avatarColor;
    }
    if (dailyGoal !== undefined) {
      const g = Number(dailyGoal);
      if (!Number.isInteger(g) || g < 1 || g > 20) return res.status(400).json({ message: 'Daily goal must be between 1 and 20' });
      req.user.dailyGoal = g;
    }
    await req.user.save();
    res.json(req.user.toSafe());
  } catch (e) { next(e); }
});

router.put('/password', async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 8)
      return res.status(400).json({ message: 'New password must be at least 8 characters' });
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matchPassword(String(currentPassword || ''))))
      return res.status(400).json({ message: 'Current password is incorrect' });
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated' });
  } catch (e) { next(e); }
});

module.exports = router;

const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const sign = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
const emailOk = (e) => /^\S+@\S+\.\S+$/.test(e || '');

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim()) return res.status(400).json({ message: 'Name is required' });
    if (!emailOk(email)) return res.status(400).json({ message: 'Enter a valid email address' });
    if (!password || password.length < 8)
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    if (await User.findOne({ email: email.toLowerCase() }))
      return res.status(409).json({ message: 'An account with this email already exists' });
    const user = await User.create({ name, email, password });
    res.status(201).json({ token: sign(user._id), user: user.toSafe() });
  } catch (e) { next(e); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || '').toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(String(password || ''))))
      return res.status(401).json({ message: 'Incorrect email or password' });
    res.json({ token: sign(user._id), user: user.toSafe() });
  } catch (e) { next(e); }
});

// Logout is handled client-side by discarding the token (stateless JWT).
module.exports = router;

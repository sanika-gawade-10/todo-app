const router = require('express').Router();
const mongoose = require('mongoose');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

router.use(auth);

const UPCOMING_DAYS = 7;
const escapeRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Reject malformed ids early. Every lookup below ALSO filters on user: req.user._id,
// so another user's task id behaves exactly like a non-existent id (404).
const validId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id) ? next() : res.status(404).json({ message: 'Task not found' });

function pick(body) {
  const out = {};
  if (body.title !== undefined) out.title = String(body.title).trim();
  if (body.description !== undefined) out.description = String(body.description);
  if (body.priority !== undefined) out.priority = body.priority;
  if (body.dueDate !== undefined) out.dueDate = body.dueDate ? new Date(body.dueDate) : null;
  return out;
}
function check(data, partial) {
  if (!partial && !data.title) return 'Title is required';
  if (data.title !== undefined && !data.title) return 'Title is required';
  if (data.priority && !['low', 'medium', 'high'].includes(data.priority)) return 'Priority must be low, medium or high';
  if (data.dueDate && isNaN(data.dueDate)) return 'Due date is not valid';
  return null;
}

// GET /api/tasks?status=pending|completed|overdue|upcoming&priority=&q=&sort=
router.get('/', async (req, res, next) => {
  try {
    const { status, priority, q, sort } = req.query;
    const now = new Date();
    const soon = new Date(now.getTime() + UPCOMING_DAYS * 864e5);
    const filter = { user: req.user._id };

    if (status === 'completed') filter.completed = true;
    else if (status === 'pending') filter.completed = false;
    else if (status === 'overdue') Object.assign(filter, { completed: false, dueDate: { $lt: now } });
    else if (status === 'upcoming') Object.assign(filter, { completed: false, dueDate: { $gte: now, $lte: soon } });

    if (['low', 'medium', 'high'].includes(priority)) filter.priority = priority;
    if (q) {
      const rx = new RegExp(escapeRx(String(q).slice(0, 60)), 'i');
      filter.$or = [{ title: rx }, { description: rx }];
    }
    const order = sort === 'created' ? { createdAt: -1 } : { completed: 1, dueDate: 1, createdAt: -1 };
    const tasks = await Task.find(filter).sort(order);
    res.json(tasks);
  } catch (e) { next(e); }
});

// GET /api/tasks/stats?tz=<Date.getTimezoneOffset()>
// Counts for the overview, today's progress, 7-day chart and completion streak.
router.get('/stats', async (req, res, next) => {
  try {
    const now = new Date();
    const soon = new Date(now.getTime() + UPCOMING_DAYS * 864e5);
    const u = req.user._id;
    const tz = parseInt(req.query.tz, 10) || 0;
    const dayKey = (d) => new Date(d.getTime() - tz * 60000).toISOString().slice(0, 10);

    const [pending, completed, overdue, upcoming, recent] = await Promise.all([
      Task.countDocuments({ user: u, completed: false }),
      Task.countDocuments({ user: u, completed: true }),
      Task.countDocuments({ user: u, completed: false, dueDate: { $lt: now } }),
      Task.countDocuments({ user: u, completed: false, dueDate: { $gte: now, $lte: soon } }),
      Task.find({ user: u, completed: true, completedAt: { $gte: new Date(now.getTime() - 60 * 864e5) } })
        .select('completedAt').lean(),
    ]);

    const perDay = {};
    recent.forEach((t) => { const k = dayKey(t.completedAt); perDay[k] = (perDay[k] || 0) + 1; });
    const week = [];
    for (let i = 6; i >= 0; i--) {
      const k = dayKey(new Date(now.getTime() - i * 864e5));
      week.push({ date: k, count: perDay[k] || 0 });
    }
    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const k = dayKey(new Date(now.getTime() - i * 864e5));
      if (perDay[k]) streak++;
      else if (i > 0) break; // today may still be empty without breaking the streak
    }
    const total = pending + completed;
    res.json({
      pending, completed, overdue, upcoming, upcomingDays: UPCOMING_DAYS, total,
      rate: total ? Math.round((completed / total) * 100) : 0,
      completedToday: perDay[dayKey(now)] || 0, streak, week,
    });
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const data = pick(req.body);
    const err = check(data, false);
    if (err) return res.status(400).json({ message: err });
    const task = await Task.create({ ...data, user: req.user._id }); // owner always from token
    res.status(201).json(task);
  } catch (e) { next(e); }
});

router.get('/:id', validId, async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (e) { next(e); }
});

router.put('/:id', validId, async (req, res, next) => {
  try {
    const data = pick(req.body);
    const err = check(data, true);
    if (err) return res.status(400).json({ message: err });
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (e) { next(e); }
});

// PATCH /api/tasks/:id/complete  body: { completed: true|false }
router.patch('/:id/complete', validId, async (req, res, next) => {
  try {
    const completed = !!req.body.completed;
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: { completed, completedAt: completed ? new Date() : null } },
      { new: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (e) { next(e); }
});

router.delete('/:id', validId, async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (e) { next(e); }
});

module.exports = router;

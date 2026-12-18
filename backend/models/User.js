const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, maxlength: 20, default: '' },
    bio: { type: String, trim: true, maxlength: 200, default: '' },
    title: { type: String, trim: true, maxlength: 60, default: '' },
    location: { type: String, trim: true, maxlength: 60, default: '' },
    avatarColor: { type: String, default: '#0E9F9A' },
    dailyGoal: { type: Number, min: 1, max: 20, default: 3 },
    password: { type: String, required: true, select: false },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.methods.toSafe = function () {
  return {
    id: this._id, name: this.name, email: this.email, phone: this.phone, bio: this.bio,
    title: this.title, location: this.location, avatarColor: this.avatarColor,
    dailyGoal: this.dailyGoal, createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);

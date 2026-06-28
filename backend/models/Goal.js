const mongoose = require('mongoose');
const goalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  targetAmount: { type: Number, required: true, min: 1 },
  savedAmount: { type: Number, default: 0 },
  targetDate: { type: Date, required: true },
  category: { type: String, enum: ['Electronics','Travel','Education','Emergency Fund','Vehicle','House','Other'], default: 'Other' },
  isCompleted: { type: Boolean, default: false },
  color: { type: String, default: '#6366f1' }
}, { timestamps: true });
module.exports = mongoose.model('Goal', goalSchema);

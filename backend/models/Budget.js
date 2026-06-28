const mongoose = require('mongoose');
const budgetSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  month: { type: Number, required: true },
  year: { type: Number, required: true },
  limits: {
    Food: { type: Number, default: 0 },
    Travel: { type: Number, default: 0 },
    Shopping: { type: Number, default: 0 },
    Entertainment: { type: Number, default: 0 },
    Bills: { type: Number, default: 0 },
    Education: { type: Number, default: 0 },
    Health: { type: Number, default: 0 },
    Rent: { type: Number, default: 0 },
    Investment: { type: Number, default: 0 },
    Other: { type: Number, default: 0 }
  }
}, { timestamps: true });
budgetSchema.index({ user: 1, month: 1, year: 1 }, { unique: true });
module.exports = mongoose.model('Budget', budgetSchema);

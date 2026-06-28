const mongoose = require('mongoose');
const expenseSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0 },
  category: { type: String, required: true, enum: ['Food','Travel','Shopping','Entertainment','Bills','Education','Health','Rent','Investment','Other'] },
  paymentMode: { type: String, enum: ['Cash','UPI','Credit Card','Debit Card','Net Banking','Other'], default: 'UPI' },
  date: { type: Date, required: true, default: Date.now },
  notes: { type: String, default: '' }
}, { timestamps: true });
expenseSchema.index({ user: 1, date: -1 });
module.exports = mongoose.model('Expense', expenseSchema);

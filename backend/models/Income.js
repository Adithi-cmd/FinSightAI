const mongoose = require('mongoose');
const incomeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0 },
  category: { type: String, required: true, enum: ['Salary','Freelance','Business','Investment','Gift','Rental','Other'] },
  paymentMode: { type: String, enum: ['Cash','UPI','Bank Transfer','Cheque','Other'], default: 'Bank Transfer' },
  date: { type: Date, required: true, default: Date.now },
  notes: { type: String, default: '' }
}, { timestamps: true });
module.exports = mongoose.model('Income', incomeSchema);

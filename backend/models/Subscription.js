const mongoose = require('mongoose');
const subSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0 },
  billingCycle: { type: String, enum: ['Monthly','Quarterly','Yearly'], default: 'Monthly' },
  nextBillingDate: { type: Date, required: true },
  category: { type: String, enum: ['Streaming','Music','Fitness','Internet','Mobile','Software','Other'], default: 'Other' },
  isActive: { type: Boolean, default: true },
  color: { type: String, default: '#8b5cf6' }
}, { timestamps: true });
module.exports = mongoose.model('Subscription', subSchema);

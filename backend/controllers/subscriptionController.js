const Subscription = require('../models/Subscription');
exports.getSubscriptions = async (req, res) => {
  try {
    const subs = await Subscription.find({ user: req.user._id, isActive: true }).sort({ nextBillingDate: 1 });
    const now = new Date();
    const upcoming = subs.filter(s => {
      const diff = (new Date(s.nextBillingDate) - now) / (1000 * 60 * 60 * 24);
      return diff <= 7 && diff >= 0;
    });
    res.json({ success: true, data: subs, upcoming });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};
exports.createSubscription = async (req, res) => {
  try {
    const sub = await Subscription.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: sub });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};
exports.updateSubscription = async (req, res) => {
  try {
    const sub = await Subscription.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true });
    if (!sub) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: sub });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};
exports.deleteSubscription = async (req, res) => {
  try {
    await Subscription.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Deleted' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

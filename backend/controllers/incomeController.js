const Income = require('../models/Income');
exports.getIncomes = async (req, res) => {
  try {
    const { category, startDate, endDate, page = 1, limit = 20 } = req.query;
    const filter = { user: req.user._id };
    if (category) filter.category = category;
    if (startDate || endDate) { filter.date = {}; if (startDate) filter.date.$gte = new Date(startDate); if (endDate) filter.date.$lte = new Date(endDate); }
    const total = await Income.countDocuments(filter);
    const incomes = await Income.find(filter).sort({ date: -1 }).skip((page - 1) * limit).limit(Number(limit));
    res.json({ success: true, data: incomes, total });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};
exports.addIncome = async (req, res) => {
  try {
    const income = await Income.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: income });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};
exports.updateIncome = async (req, res) => {
  try {
    const income = await Income.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true });
    if (!income) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: income });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};
exports.deleteIncome = async (req, res) => {
  try {
    const income = await Income.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!income) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, message: 'Deleted' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};
exports.getMonthlyTrend = async (req, res) => {
  try {
    const { year } = req.query;
    const monthly = await Income.aggregate([
      { $match: { user: req.user._id, date: { $gte: new Date(year + '-01-01'), $lte: new Date(year + '-12-31') } } },
      { $group: { _id: { month: { $month: '$date' } }, total: { $sum: '$amount' } } },
      { $sort: { '_id.month': 1 } }
    ]);
    res.json({ success: true, data: monthly });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const Expense = require('../models/Expense');
exports.getExpenses = async (req, res) => {
  try {
    const { category, paymentMode, startDate, endDate, search, page = 1, limit = 20 } = req.query;
    const filter = { user: req.user._id };
    if (category) filter.category = category;
    if (paymentMode) filter.paymentMode = paymentMode;
    if (startDate || endDate) { filter.date = {}; if (startDate) filter.date.$gte = new Date(startDate); if (endDate) filter.date.$lte = new Date(endDate); }
    if (search) filter.title = { $regex: search, $options: 'i' };
    const total = await Expense.countDocuments(filter);
    const expenses = await Expense.find(filter).sort({ date: -1 }).skip((page - 1) * limit).limit(Number(limit));
    res.json({ success: true, data: expenses, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};
exports.addExpense = async (req, res) => {
  try {
    const expense = await Expense.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: expense });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};
exports.updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true });
    if (!expense) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: expense });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};
exports.deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!expense) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, message: 'Deleted' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};
exports.getExpenseSummary = async (req, res) => {
  try {
    const { month, year } = req.query;
    const start = new Date(year, month, 1);
    const end = new Date(year, Number(month) + 1, 0, 23, 59, 59);
    const categoryWise = await Expense.aggregate([
      { $match: { user: req.user._id, date: { $gte: start, $lte: end } } },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ]);
    res.json({ success: true, data: { categoryWise, total: categoryWise.reduce((s, c) => s + c.total, 0) } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};
exports.getMonthlyTrend = async (req, res) => {
  try {
    const { year } = req.query;
    const monthly = await Expense.aggregate([
      { $match: { user: req.user._id, date: { $gte: new Date(year + '-01-01'), $lte: new Date(year + '-12-31') } } },
      { $group: { _id: { month: { $month: '$date' } }, total: { $sum: '$amount' } } },
      { $sort: { '_id.month': 1 } }
    ]);
    res.json({ success: true, data: monthly });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

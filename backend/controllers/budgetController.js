const Budget = require('../models/Budget');
const Expense = require('../models/Expense');
exports.getBudget = async (req, res) => {
  try {
    const { month, year } = req.query;
    let budget = await Budget.findOne({ user: req.user._id, month: Number(month), year: Number(year) });
    if (!budget) budget = { limits: {}, month: Number(month), year: Number(year) };
    const start = new Date(year, month, 1);
    const end = new Date(year, Number(month) + 1, 0, 23, 59, 59);
    const spending = await Expense.aggregate([
      { $match: { user: req.user._id, date: { $gte: start, $lte: end } } },
      { $group: { _id: '$category', spent: { $sum: '$amount' } } }
    ]);
    const spendingMap = {};
    spending.forEach(s => { spendingMap[s._id] = s.spent; });
    res.json({ success: true, data: { budget, spending: spendingMap } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};
exports.setBudget = async (req, res) => {
  try {
    const { month, year, limits } = req.body;
    const budget = await Budget.findOneAndUpdate(
      { user: req.user._id, month: Number(month), year: Number(year) },
      { limits },
      { new: true, upsert: true }
    );
    res.json({ success: true, data: budget });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};

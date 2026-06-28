const Expense = require('../models/Expense');
const Income = require('../models/Income');
exports.getReportData = async (req, res) => {
  try {
    const { startDate, endDate, type = 'all' } = req.query;
    const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), 0, 1);
    const end = endDate ? new Date(endDate) : new Date();
    const result = {};
    if (type === 'all' || type === 'expense') result.expenses = await Expense.find({ user: req.user._id, date: { $gte: start, $lte: end } }).sort({ date: -1 }).lean();
    if (type === 'all' || type === 'income') result.incomes = await Income.find({ user: req.user._id, date: { $gte: start, $lte: end } }).sort({ date: -1 }).lean();
    res.json({ success: true, data: result });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};
exports.getDashboardSummary = async (req, res) => {
  try {
    const now = new Date();
    const thisStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    const [totalExpense, totalIncome, recentTransactions, categoryBreakdown] = await Promise.all([
      Expense.aggregate([{ $match: { user: req.user._id, date: { $gte: thisStart, $lte: thisEnd } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Income.aggregate([{ $match: { user: req.user._id, date: { $gte: thisStart, $lte: thisEnd } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Expense.find({ user: req.user._id }).sort({ date: -1 }).limit(5).lean(),
      Expense.aggregate([{ $match: { user: req.user._id, date: { $gte: thisStart, $lte: thisEnd } } }, { $group: { _id: '$category', total: { $sum: '$amount' } } }, { $sort: { total: -1 } }])
    ]);
    const expense = totalExpense[0]?.total || 0;
    const income = totalIncome[0]?.total || 0;
    res.json({ success: true, data: { currentMonthExpense: expense, currentMonthIncome: income, balance: income - expense, savingsRate: income > 0 ? ((income - expense) / income * 100).toFixed(1) : 0, recentTransactions, categoryBreakdown } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

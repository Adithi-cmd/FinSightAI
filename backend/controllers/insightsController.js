const Expense = require('../models/Expense');
const Income = require('../models/Income');
const Budget = require('../models/Budget');
exports.getInsights = async (req, res) => {
  try {
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();
    const lastMonth = thisMonth === 0 ? 11 : thisMonth - 1;
    const lastMonthYear = thisMonth === 0 ? thisYear - 1 : thisYear;
    const thisStart = new Date(thisYear, thisMonth, 1);
    const thisEnd = new Date(thisYear, thisMonth + 1, 0, 23, 59, 59);
    const lastStart = new Date(lastMonthYear, lastMonth, 1);
    const lastEnd = new Date(lastMonthYear, lastMonth + 1, 0, 23, 59, 59);
    const [thisExp, lastExp, thisInc, budget] = await Promise.all([
      Expense.aggregate([{ $match: { user: req.user._id, date: { $gte: thisStart, $lte: thisEnd } } }, { $group: { _id: '$category', total: { $sum: '$amount' } } }]),
      Expense.aggregate([{ $match: { user: req.user._id, date: { $gte: lastStart, $lte: lastEnd } } }, { $group: { _id: '$category', total: { $sum: '$amount' } } }]),
      Income.aggregate([{ $match: { user: req.user._id, date: { $gte: thisStart, $lte: thisEnd } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Budget.findOne({ user: req.user._id, month: thisMonth, year: thisYear })
    ]);
    const thisMap = {}, lastMap = {};
    thisExp.forEach(e => { thisMap[e._id] = e.total; });
    lastExp.forEach(e => { lastMap[e._id] = e.total; });
    const totalThisExp = Object.values(thisMap).reduce((s, v) => s + v, 0);
    const totalLastExp = Object.values(lastMap).reduce((s, v) => s + v, 0);
    const totalIncome = thisInc[0]?.total || 0;
    const savings = totalIncome - totalThisExp;
    const savingsRate = totalIncome > 0 ? ((savings / totalIncome) * 100).toFixed(1) : 0;
    const insights = [];
    const topCat = Object.entries(thisMap).sort((a, b) => b[1] - a[1])[0];
    if (topCat) insights.push({ type: 'info', icon: '📊', text: 'Highest spending: ' + topCat[0] + ' at Rs.' + topCat[1].toLocaleString() });
    if (totalLastExp > 0) {
      const diff = ((totalThisExp - totalLastExp) / totalLastExp * 100).toFixed(1);
      if (diff > 10) insights.push({ type: 'warning', icon: '⚠️', text: 'Expenses up ' + diff + '% vs last month.' });
      else if (diff < -10) insights.push({ type: 'success', icon: '✅', text: 'Expenses down ' + Math.abs(diff) + '% vs last month!' });
    }
    if (budget?.limits) {
      for (const [cat, limit] of Object.entries(budget.limits)) {
        if (limit > 0 && thisMap[cat]) {
          const pct = (thisMap[cat] / limit * 100).toFixed(0);
          if (pct > 90) insights.push({ type: 'danger', icon: '🚨', text: cat + ' budget ' + pct + '% used!' });
        }
      }
    }
    if (totalIncome > 0) {
      if (savingsRate < 10) insights.push({ type: 'warning', icon: '💰', text: 'Savings rate only ' + savingsRate + '%. Target 20%.' });
      else insights.push({ type: 'success', icon: '🎉', text: 'Saving ' + savingsRate + '% of income this month!' });
    }
    res.json({ success: true, data: { insights, summary: { totalExpense: totalThisExp, totalIncome, savings, savingsRate, topCategory: topCat ? topCat[0] : null } } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const Goal = require('../models/Goal');
exports.getGoals = async (req, res) => {
  try {
    const goals = await Goal.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: goals });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};
exports.createGoal = async (req, res) => {
  try {
    const goal = await Goal.create({ ...req.body, user: req.user._id });
    res.status(201).json({ success: true, data: goal });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};
exports.updateGoal = async (req, res) => {
  try {
    const goal = await Goal.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true });
    if (!goal) return res.status(404).json({ success: false, message: 'Not found' });
    if (goal.savedAmount >= goal.targetAmount) { goal.isCompleted = true; await goal.save(); }
    res.json({ success: true, data: goal });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
};
exports.deleteGoal = async (req, res) => {
  try {
    await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Deleted' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
};

const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

exports.getBudget = async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year  = parseInt(req.query.year)  || now.getFullYear();

    const budget = await Budget.findOne({ userId: req.user._id, month, year });

    const startDate = new Date(year, month - 1, 1);
    const endDate   = new Date(year, month, 0, 23, 59, 59);

    const [spent] = await Transaction.aggregate([
      { $match: { userId: req.user._id, type: 'expense', date: { $gte: startDate, $lte: endDate } } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const totalSpent = spent?.total || 0;
    const limit      = budget?.monthlyBudget || 0;
    const percent    = limit > 0 ? Math.round((totalSpent / limit) * 100) : 0;

    res.json({
      success: true,
      data: { budget, totalSpent, percent, warning: percent >= 80 }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.setBudget = async (req, res) => {
  try {
    const { monthlyBudget, month, year } = req.body;
    const budget = await Budget.findOneAndUpdate(
      { userId: req.user._id, month, year },
      { monthlyBudget },
      { upsert: true, new: true, runValidators: true }
    );
    res.json({ success: true, data: budget });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

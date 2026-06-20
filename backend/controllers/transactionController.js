const Transaction = require('../models/Transaction');

exports.getAll = async (req, res) => {
  try {
    const { search, type, category, startDate, endDate, sortBy = 'date', order = 'desc' } = req.query;
    const filter = { userId: req.user._id };

    if (type)     filter.type = type;
    if (category) filter.category = category;
    if (search)   filter.title = { $regex: search, $options: 'i' };
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate)   filter.date.$lte = new Date(endDate);
    }

    const sort = { [sortBy]: order === 'asc' ? 1 : -1 };
    const transactions = await Transaction.find(filter).sort(sort);
    res.json({ success: true, data: transactions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const t = await Transaction.findOne({ _id: req.params.id, userId: req.user._id });
    if (!t) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: t });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const t = await Transaction.create({ ...req.body, userId: req.user._id });
    res.status(201).json({ success: true, data: t });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const t = await Transaction.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!t) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: t });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const t = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!t) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getSummary = async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totals] = await Transaction.aggregate([
      { $match: { userId } },
      { $group: {
        _id: null,
        totalIncome:  { $sum: { $cond: [{ $eq: ['$type','income']  }, '$amount', 0] } },
        totalExpense: { $sum: { $cond: [{ $eq: ['$type','expense'] }, '$amount', 0] } },
      }}
    ]);

    const [monthly] = await Transaction.aggregate([
      { $match: { userId, date: { $gte: startOfMonth } } },
      { $group: {
        _id: null,
        monthIncome:  { $sum: { $cond: [{ $eq: ['$type','income']  }, '$amount', 0] } },
        monthExpense: { $sum: { $cond: [{ $eq: ['$type','expense'] }, '$amount', 0] } },
      }}
    ]);

    const recent = await Transaction.find({ userId }).sort({ date: -1 }).limit(5);

    const categoryBreakdown = await Transaction.aggregate([
      { $match: { userId, type: 'expense' } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        totalIncome:  totals?.totalIncome  || 0,
        totalExpense: totals?.totalExpense || 0,
        balance:     (totals?.totalIncome || 0) - (totals?.totalExpense || 0),
        monthIncome:  monthly?.monthIncome  || 0,
        monthExpense: monthly?.monthExpense || 0,
        recent,
        categoryBreakdown,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMonthlyChart = async (req, res) => {
  try {
    const data = await Transaction.aggregate([
      { $match: { userId: req.user._id } },
      { $group: {
        _id: { year: { $year: '$date' }, month: { $month: '$date' }, type: '$type' },
        total: { $sum: '$amount' }
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getWeeklyChart = async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const data = await Transaction.aggregate([
      { $match: { userId: req.user._id, type: 'expense', date: { $gte: sevenDaysAgo } } },
      { $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
        total: { $sum: '$amount' }
      }},
      { $sort: { _id: 1 } }
    ]);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

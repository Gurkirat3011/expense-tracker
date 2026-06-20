const Transaction = require('../models/Transaction');
const PDFDocument = require('pdfkit');
const { Parser }  = require('json2csv');

exports.getMonthlyReport = async (req, res) => {
  try {
    const month = parseInt(req.query.month) || new Date().getMonth() + 1;
    const year  = parseInt(req.query.year)  || new Date().getFullYear();

    const start = new Date(year, month - 1, 1);
    const end   = new Date(year, month, 0, 23, 59, 59);

    const transactions = await Transaction.find({
      userId: req.user._id, date: { $gte: start, $lte: end }
    }).sort({ date: -1 });

    const income  = transactions.filter(t => t.type === 'income' ).reduce((s,t) => s + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((s,t) => s + t.amount, 0);

    const byCategory = {};
    transactions.forEach(t => {
      if (!byCategory[t.category]) byCategory[t.category] = { income: 0, expense: 0 };
      byCategory[t.category][t.type] += t.amount;
    });

    res.json({ success: true, data: { transactions, income, expense, balance: income - expense, byCategory } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.downloadPDF = async (req, res) => {
  try {
    const month = parseInt(req.query.month) || new Date().getMonth() + 1;
    const year  = parseInt(req.query.year)  || new Date().getFullYear();
    const start = new Date(year, month - 1, 1);
    const end   = new Date(year, month, 0, 23, 59, 59);

    const transactions = await Transaction.find({
      userId: req.user._id, date: { $gte: start, $lte: end }
    }).sort({ date: -1 });

    const income  = transactions.filter(t => t.type === 'income' ).reduce((s,t) => s + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((s,t) => s + t.amount, 0);

    const doc = new PDFDocument({ margin: 40 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=report-${year}-${month}.pdf`);
    doc.pipe(res);

    doc.fontSize(20).text('Expense Tracker Report', { align: 'center' });
    doc.moveDown().fontSize(12).text(`Period: ${month}/${year}`, { align: 'center' });
    doc.moveDown();
    doc.text(`Total Income: ₹${income.toFixed(2)}`);
    doc.text(`Total Expense: ₹${expense.toFixed(2)}`);
    doc.text(`Balance: ₹${(income - expense).toFixed(2)}`);
    doc.moveDown();
    doc.fontSize(14).text('Transactions', { underline: true });
    doc.moveDown(0.5);

    transactions.forEach(t => {
      doc.fontSize(10).text(
        `${new Date(t.date).toLocaleDateString()} | ${t.title} | ${t.category} | ${t.type === 'income' ? '+' : '-'}₹${t.amount}`
      );
    });

    doc.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.downloadCSV = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user._id }).sort({ date: -1 });
    const fields = ['title','amount','type','category','date','notes'];
    const parser = new Parser({ fields });
    const csv = parser.parse(transactions.map(t => ({
      title: t.title, amount: t.amount, type: t.type,
      category: t.category, date: new Date(t.date).toLocaleDateString(), notes: t.notes
    })));

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

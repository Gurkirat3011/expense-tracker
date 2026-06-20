const mongoose = require('mongoose');

const INCOME_CATS  = ['Salary','Freelance','Business','Investment','Other'];
const EXPENSE_CATS = ['Food','Shopping','Transport','Bills','Entertainment','Health','Education','Other'];

const transactionSchema = new mongoose.Schema({
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:    { type: String, required: true, trim: true },
  amount:   { type: Number, required: true, min: 0 },
  type:     { type: String, enum: ['income', 'expense'], required: true },
  category: { type: String, required: true },
  date:     { type: Date, required: true, default: Date.now },
  notes:    { type: String, default: '' },
}, { timestamps: true });

transactionSchema.pre('save', function (next) {
  const allowed = this.type === 'income' ? INCOME_CATS : EXPENSE_CATS;
  if (!allowed.includes(this.category)) {
    return next(new Error(`Invalid category "${this.category}" for type "${this.type}"`));
  }
  next();
});

module.exports = mongoose.model('Transaction', transactionSchema);

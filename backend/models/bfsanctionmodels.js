const mongoose = require('mongoose');

const bfsanctionSchema = new mongoose.Schema({
  purchaseId: { type: String, required: true, unique: true },
  procsNo: { type: String, required: true },
  procsDate: { type: Date, required: true },
  subject: { type: String, required: true },
  sanctionedAmount: { type: Number, required: true },
  sanctionedAmountInWords: { type: String, required: true },
  vendorName: { type: String, required: true },
  headOfAccount: { type: String, required: true },
  budgetAllotment: { type: Number, required: true },
  amountIncurred: { type: Number, required: true },
  balanceAmount: { type: Number, required: true },
  sanctionRegisterSlNo: { type: String, required: true },
  sanctionRegisterPageNo: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['draft', 'submitted'], default: 'draft' },
}, { timestamps: true });

const BfSanction = mongoose.model('BfSanction', bfsanctionSchema, 'bfsanction');

module.exports = BfSanction;
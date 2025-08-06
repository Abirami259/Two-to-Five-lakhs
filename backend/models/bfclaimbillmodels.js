const mongoose = require('mongoose');

const bfclaimbillSchema = new mongoose.Schema({
  purchaseId: { type: String, required: true, unique: true },
  month: { type: String, required: true },
  auBillNo: { type: String, required: false },
  headOfAccount: { type: String, required: true },
  hodsSanctionProcNo: { type: String, required: true },
  supplyOrderNoAndDate: { type: String, required: true },
  invoiceNoAndDate: { type: String, required: true },
  detailsOfClaim: { type: String, required: true },
  nameOfTheFirm: { type: String, required: true },
  amount: { type: Number, required: true },
  amountInWords: { type: String, required: true },
  nameOfThePayee: { type: String, required: true },
  appropriation: { type: Number, required: true },
  amountSpendSoFar: { type: Number, required: true },
  balanceAmount: { type: Number, required: true },
  status: { type: String, enum: ['draft', 'submitted'], default: 'draft' },
}, { timestamps: true });

const BfClaimbill = mongoose.model('BfClaimbill', bfclaimbillSchema, 'bfclaimbill');

module.exports = BfClaimbill;
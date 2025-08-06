const mongoose = require('mongoose');

const vendorQuoteSchema = new mongoose.Schema({
  vendorName: { type: String, required: true },
  ratePerUnit: { type: Number, required: true },
  amount: { type: Number, required: true },
  gstPercentage: { type: Number, required: true },
  gstAmount: { type: Number, required: true },
  total: { type: Number, required: true },
  buyBackValue: { type: Number, required: true },
  buyBackTotal: { type: Number, required: true },
  netValue: { type: Number, required: true },
  make: { type: String },
  warranty: { type: String },
  paymentTerms: { type: String },
  deliveryPeriod: { type: String },
  validity: { type: String },
  gstNo: { type: String },
});

// Main schema including lowestVendor
const bfComparativeSchema = new mongoose.Schema({
  purchaseId: { type: String, required: true, unique: true },
  statementDate: { type: Date, required: true },
  itemDescription: { type: String, required: true },
  quantity: { type: Number, required: true, default: 0 },
  vendors: [vendorQuoteSchema],
  lowestVendor: [vendorQuoteSchema],  // new field for lowest vendor
  recommendation: { type: String, required: true },
  status: { type: String, enum: ['draft', 'submitted', 'approved'], default: 'draft' },
  submittedAt: { type: Date, default: Date.now },
});

const BfComparative = mongoose.model('BfComparative', bfComparativeSchema, 'bfcomparative');

module.exports = BfComparative;

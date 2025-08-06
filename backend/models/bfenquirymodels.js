// bfenquirymodels.js
const mongoose = require('mongoose');

const bfenquirySchema = new mongoose.Schema({
  purchaseId: { type: String, required: true, unique: true },
  lrNo: { type: String, required: true },
  date: { type: Date, required: true },
  subject: { type: String, required: true },
  items: [
    {
      slNo: Number,
      itemDescription: String,
      quantity: Number,
    },
  ],
  vendors: [
    {
      name: String,
      address: String,
    },
  ],
  submittedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['draft', 'submitted'], default: 'draft' },
});

const BfEnquiry = mongoose.model('BfEnquiry', bfenquirySchema, 'bfenquiry');

module.exports = BfEnquiry;
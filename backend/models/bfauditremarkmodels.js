const mongoose = require('mongoose');

// Define the Mongoose schema for the Audit Remark data
const bfAuditremarkSchema = new mongoose.Schema({
  purchaseId: { type: String, required: true, unique: true },
  lrNo: { type: String, required: true },
  lrDate: { type: Date, required: true },
  toRecipient: { type: String, required: true },
  subject: { type: String, required: true },
  purchaseDetails: { type: String, required: true },
  amount: { type: Number, required: true },
  amountInWords: { type: String, required: true },
  vendorName: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['draft', 'submitted'], default: 'draft' },
}, { timestamps: true });

// Create the Mongoose model
const BfAuditremark = mongoose.model('BfAuditremark', bfAuditremarkSchema, 'bfauditremark');

module.exports = BfAuditremark;

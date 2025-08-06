const mongoose = require('mongoose');

const approvalItemSchema = new mongoose.Schema({
  slNo: { type: Number, required: true },
  itemDescription: { type: String, required: true },
  location: { type: String, required: true },
  basicPrice: { type: Number, required: true },
  quantity: { type: Number, required: true },
  totalBasicPrice: { type: Number, required: true },
  gstValue: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
});

const approvalSignatureSchema = new mongoose.Schema({
  name: { type: String, required: true },
  designation: { type: String, required: false },
  department: { type: String, required: false }
});

const bfConvenerApprovalSchema = new mongoose.Schema({
  purchaseId: { type: String, required: true, unique: true },
  refNo: { type: String, required: true },
  date: { type: String, required: true },
  subject: { type: String, required: true },
  background: { type: String, required: true },
  items: { type: [approvalItemSchema], default: [] },
  buyBackScheme: { type: Boolean, default: false },
  costEstimate: { type: Number, required: false },
  headOfAccount: { type: String, required: false },
  // Adding the new fields to the schema
  buyBackValue: { type: Number, required: false, default: 0 },
  approximateCost: { type: Number, required: false, default: 0 },
  budgetAllotted: { type: Number, required: false, default: 0 },
  amountIncurred: { type: Number, required: false, default: 0 },
  balance: { type: Number, required: false, default: 0 },
  vendor: { type: String, required: false },
  refMinutesDate: { type: String, required: false },
  signatures: { type: [approvalSignatureSchema], default: [] },
  approvalStatus: { type: String, default: 'PENDING' },
  createdAt: { type: Date, default: Date.now },
  isCompleted: { type: Boolean, default: false },
});

const BfConvenerApproval = mongoose.model('BfConvenerApproval', bfConvenerApprovalSchema);

module.exports = BfConvenerApproval;
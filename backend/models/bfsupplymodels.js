const mongoose = require('mongoose');

const supplyItemSchema = new mongoose.Schema({
  itemName: { type: String, required: true },
  quantity: { type: Number, required: true },
  ratePerUnit: { type: Number, required: true }, // Equivalent to basicPrice
  amount: { type: Number, required: true },
   // Equivalent to basicPrice * quantity
});

const supplyBuybackItemSchema = new mongoose.Schema({
  itemName: String,
  quantity: Number,
  buybackPrice: Number,
  totalBuybackCost: Number,
});

const supplyVendorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: { type: String, required: true },
});

const bfsupplySchema = new mongoose.Schema({
  purchaseId: { type: String, required: true, unique: true },
  orderNo: { type: String, required: true },
  orderDate: { type: Date, required: true },
  vendor: { type: supplyVendorSchema, required: true },
  subject: { type: String, required: true },
  reference: { type: String, required: true },
  items: [supplyItemSchema],
  buybackItems: [supplyBuybackItemSchema],
  netTotal: { type: Number, required: true },
  warranty: { type: String, default: '24 Months Warranty' },
  deliveryPeriod: { type: String, default: '1 week from the date of receipt of Supply order' },
  submittedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['draft', 'submitted'], default: 'draft' },
}, { timestamps: true });

const BfSupplyOrder = mongoose.model('BfSupplyOrder', bfsupplySchema, 'bfsupplyorders');

module.exports = BfSupplyOrder;
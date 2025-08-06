const mongoose = require('mongoose');

const attendeeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  designation: {
    type: String,
    required: true
  },
});

const quotationSchema = new mongoose.Schema({
  firmName: {
    type: String,
    required: true,
  },
  item: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
});

const bfMinutesSchema = new mongoose.Schema({
  purchaseId: {
    type: String,
    required: true,
    unique: true,
  },
  date: {
    type: Date,
    required: true,
  },
  time: {
    type: String,
    required: true,
  },
  attendees: [attendeeSchema],
  subject: {
    type: String,
    required: true,
  },
  reference: {
    type: String,
    required: true,
  },
  quotationsReceived: {
    type: Number,
    required: true,
  },
  firmsQuoted: {
    type: Number,
    required: true,
  },
  lowestQuotation: {
    firmName: {
      type: String,
      required: true,
    },
    totalCost: {
      type: Number,
      required: true,
    },
  },
  negotiatedQuotation: {
    firmName: {
      type: String,
      required: true,
    },
    totalCost: {
      type: Number,
      required: true,
    },
    items: [{
      itemName: String,
      quantity: Number,
      basicPrice: Number,
      tax: Number,
      totalCost: Number
    }],
    buybackItems: [{
      itemName: String,
      quantity: Number,
      buybackPrice: Number,
      totalBuybackCost: Number,
    }],
  },
  headOfAccount: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['draft', 'submitted'],
    default: 'draft',
  },
}, { timestamps: true });

const BfMinutes = mongoose.model('BfMinutes', bfMinutesSchema);

module.exports = BfMinutes;
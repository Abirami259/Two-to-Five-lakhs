// src/models/bfmeetingintimationmodels.js
const mongoose = require('mongoose');

const attendeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  details: { type: String, required: true },
});

const bfMeetingIntimationSchema = new mongoose.Schema({
  purchaseId: {
    type: String,
    required: true,
    unique: true,
  },
  lrNo: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  toAttendees: [attendeeSchema],
  
  body: {
    type: String,
    required: true,
  },
  closing: {
    type: String,
    required: true,
  },
  head: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['draft', 'submitted'],
    default: 'draft',
  },
}, { timestamps: true });

const BfMeetingIntimation = mongoose.model('BfMeetingIntimation', bfMeetingIntimationSchema);

module.exports = BfMeetingIntimation;
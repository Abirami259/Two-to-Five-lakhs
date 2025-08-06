const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  designation: { type: String, required: true },
  department: { type: String, required: false }
});

const itemToReplaceSchema = new mongoose.Schema({
  itemDescription: { type: String, required: true },
  location: { type: String, required: true },
  quantity: { type: Number, required: true },
  stockEntry: { type: String, required: true }
});

const minutesMeetingSchema = new mongoose.Schema({
  purchaseId: { type: String, required: true, unique: true },
  subject: { type: String, required: true },
  meetingDate: { type: String, required: true },
  committeeMembers: { type: [memberSchema], default: [] },
  background: { type: String, required: true },
  itemsToReplace: { type: [itemToReplaceSchema], default: [] },
  committeeRecommendation: { type: String, required: true },
  isCompleted: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const BfMinutesMeeting = mongoose.model('BfMinutesMeeting', minutesMeetingSchema);

module.exports = BfMinutesMeeting;
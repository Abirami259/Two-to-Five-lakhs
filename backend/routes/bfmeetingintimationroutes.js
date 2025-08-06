// bfmeetingintimationroutes.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// Define Mongoose sub-schemas based on user's model
const attendeeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  details: {
    type: String,
    required: true,
  },
});

// Define the main MeetingIntimation Schema and Model based on user's model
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

// GET /api/bfmeetingintimation/:purchaseId - Fetch meeting intimation data
router.get('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const meetingIntimation = await BfMeetingIntimation.findOne({ purchaseId });
    if (!meetingIntimation) {
      console.log(`Meeting intimation data not found for purchaseId: ${purchaseId}.`);
      return res.status(404).json({ message: 'Meeting intimation data not found.' });
    }
    console.log(`Meeting intimation data fetched for purchaseId: ${purchaseId}`);
    return res.status(200).json(meetingIntimation);
  } catch (err) {
    console.error('Error fetching meeting intimation data:', err);
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/bfmeetingintimation/:purchaseId - Save or update meeting intimation data
router.put('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const updatedData = req.body;
    console.log(`Received update for meeting intimation for purchaseId: ${purchaseId}`);
    console.log('Request body:', updatedData);

    const updatedMeetingIntimation = await BfMeetingIntimation.findOneAndUpdate(
      { purchaseId },
      { ...updatedData, submittedAt: new Date() },
      { new: true, upsert: true, runValidators: true }
    );
    console.log(`Meeting intimation data updated for purchaseId: ${purchaseId}`);
    return res.status(200).json(updatedMeetingIntimation);
  } catch (err) {
    console.error('Error updating meeting intimation data:', err);

    if (err.name === 'ValidationError') {
      const errors = Object.keys(err.errors).map(key => err.errors[key].message);
      return res.status(400).json({ message: 'Validation failed', errors: errors });
    }

    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;

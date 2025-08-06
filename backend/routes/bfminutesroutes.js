// bfminutesroutes.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// Define Mongoose sub-schemas based on the user's provided schema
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

const lowestQuotationSchema = new mongoose.Schema({
  firmName: {
    type: String,
    required: true,
  },
  totalCost: {
    type: Number,
    required: true,
  },
});

const negotiatedItemSchema = new mongoose.Schema({
  itemName: String,
  quantity: Number,
  basicPrice: Number,
  tax: Number,
  totalCost: Number
});

const negotiatedBuybackItemSchema = new mongoose.Schema({
  itemName: String,
  quantity: Number,
  buybackPrice: Number,
  totalBuybackCost: Number,
});

const negotiatedQuotationSchema = new mongoose.Schema({
  firmName: {
    type: String,
    required: true,
  },
  totalCost: {
    type: Number,
    required: true,
  },
  items: [negotiatedItemSchema],
  buybackItems: [negotiatedBuybackItemSchema],
});

// Define the main BfMinutes Schema and Model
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
  lowestQuotation: lowestQuotationSchema,
  negotiatedQuotation: negotiatedQuotationSchema,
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

// GET /api/bfminutes/:purchaseId - Fetch minutes data
router.get('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const minutes = await BfMinutes.findOne({ purchaseId });
    if (!minutes) {
      console.log(`Minutes data not found for purchaseId: ${purchaseId}.`);
      return res.status(404).json({ message: 'Minutes data not found.' });
    }
    console.log(`Minutes data fetched for purchaseId: ${purchaseId}`);
    return res.status(200).json(minutes);
  } catch (err) {
    console.error('Error fetching minutes data:', err);
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/bfminutes/:purchaseId - Save or update minutes data
router.put('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const updatedData = req.body;
    console.log(`Received update for minutes of meeting for purchaseId: ${purchaseId}`);
    console.log('Request body:', updatedData); // <-- New log to inspect incoming data

    const updatedMinutes = await BfMinutes.findOneAndUpdate(
      { purchaseId },
      { ...updatedData, submittedAt: new Date() },
      { new: true, upsert: true, runValidators: true }
    );
    console.log(`Minutes data updated for purchaseId: ${purchaseId}`);
    return res.status(200).json(updatedMinutes);
  } catch (err) {
    console.error('Error updating minutes data:', err);

    // <-- New error handling for Mongoose validation errors
    if (err.name === 'ValidationError') {
      const errors = Object.keys(err.errors).map(key => err.errors[key].message);
      return res.status(400).json({ message: 'Validation failed', errors: errors });
    }

    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;

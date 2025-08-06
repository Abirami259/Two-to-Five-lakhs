const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema({
  purchaseId: {
    type: String,
    required: true,
    unique: true,
  },
  itemName: {
    type: String,
    required: true,
  },
  isBuyBack: {
    type: Boolean,
    default: false,
  },
  estimatedCost: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
  },
  requestedBy: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ['In Progress', 'Completed'],
    default: 'In Progress',
  },
  currentStep: {
    type: Number,
    required: true,
    default: 1,
  },
  totalSteps: {
    type: Number,
    required: true,
  },
  workflowStage: {
    type: String,
    required: true,
  },
}, {
  timestamps: true, // Adds createdAt and updatedAt managed automatically
});

const Purchase = mongoose.model('Purchase', purchaseSchema);

module.exports = Purchase;

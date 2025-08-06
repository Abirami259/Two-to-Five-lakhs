const express = require('express');
const router = express.Router();
const Purchase = require('../models/purchase.model'); // Adjust path as needed

// Define the 11 workflow steps
const steps = [
  'Minutes of Technical Committee Meeting',
  'Convener Committee Approval',
  'Enquiry',
  'Comparative Statement',
  'Meeting Intimation',
  'Minutes (Purchase Committee)',
  'Supply Order',
  'Sanction',
  'Stock Entry & Pass Order',
  'Claim Bill',
  'Audit Remark'
];

// Helper to generate unique purchase ID
const generatePurchaseId = (itemName) => {
  const now = new Date();
  const year = now.getFullYear().toString().slice(2);
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');
  const dateTime = `${year}${month}${day}${hours}${minutes}${seconds}`;
  const formattedItemName = itemName.replace(/\s+/g, '-').toLowerCase();
  return `DCSE-${formattedItemName}-${dateTime}`;
};

// POST /api/purchases - create new purchase
router.post('/', async (req, res) => {
  try {
    const { itemName, isBuyBack, estimatedCost, description, requestedBy } = req.body;

    // Validate estimated cost between 2L and 5L
    const cost = parseFloat(estimatedCost);
    if (isNaN(cost) || cost < 200000 || cost > 500000) {
      return res.status(400).json({ message: 'Estimated cost must be between 2 lakhs and 5 lakhs.' });
    }

    if (!itemName || typeof itemName !== 'string' || !requestedBy || typeof requestedBy !== 'string') {
      return res.status(400).json({ message: 'Invalid or missing itemName or requestedBy.' });
    }

    const purchaseId = generatePurchaseId(itemName);
    const initialStep = isBuyBack ? 2 : 1;

    const newPurchase = new Purchase({
      purchaseId,
      itemName,
      isBuyBack,
      estimatedCost: cost,
      description,
      requestedBy,
      status: 'In Progress',
      currentStep: initialStep,
      totalSteps: steps.length,
      workflowStage: steps[initialStep - 1],
    });

    await newPurchase.save();
    res.status(201).json(newPurchase);
  } catch (err) {
    console.error('Error creating purchase:', err);
    res.status(500).json({ message: 'Failed to create new purchase.', error: err.message });
  }
});

// PUT /api/purchases/:purchaseId - generic update by purchaseId
router.put('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const updateData = req.body;

    const updatedPurchase = await Purchase.findOneAndUpdate(
      { purchaseId },
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedPurchase) {
      return res.status(404).json({ message: `Purchase with ID ${purchaseId} not found` });
    }

    res.status(200).json(updatedPurchase);
  } catch (error) {
    console.error('Error updating purchase:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/purchases - get all purchases
router.get('/', async (req, res) => {
  try {
    const purchases = await Purchase.find({});
    res.status(200).json(purchases);
  } catch (err) {
    console.error('Error fetching purchases:', err);
    res.status(500).json({ message: 'Failed to fetch purchases.', error: err.message });
  }
});

// GET /api/purchases/:id - get purchase by purchaseId
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const purchase = await Purchase.findOne({ purchaseId: id });
    if (!purchase) {
      return res.status(404).json({ message: 'Purchase not found.' });
    }
    res.status(200).json(purchase);
  } catch (err) {
    console.error('Error fetching purchase:', err);
    res.status(500).json({ message: 'Failed to fetch purchase.', error: err.message });
  }
});

// PUT /api/purchases/resume/:id - increment step by 1 by MongoDB _id
router.put('/resume/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const purchase = await Purchase.findById(id);
    if (!purchase) return res.status(404).json({ message: 'Purchase not found.' });

    const nextStep = purchase.currentStep + 1;

    let updateFields = {};
    if (nextStep > steps.length) {
      updateFields = { status: 'Completed' };
    } else {
      updateFields = {
        currentStep: nextStep,
        workflowStage: steps[nextStep - 1],
      };
    }

    const updatedPurchase = await Purchase.findByIdAndUpdate(id, updateFields, { new: true });

    if (!updatedPurchase) return res.status(404).json({ message: 'Purchase not found during update.' });

    res.status(200).json(updatedPurchase);
  } catch (err) {
    console.error('Error resuming purchase:', err);
    res.status(500).json({ message: 'Failed to update purchase.', error: err.message });
  }
});

// PUT /api/purchases/:id/step - update currentStep explicitly by purchaseId
router.put('/:id/step', async (req, res) => {
  try {
    const { id } = req.params; // purchaseId here
    const { currentStep } = req.body;

    // Validate currentStep within allowed range including +1 step to mark complete
    if (typeof currentStep !== 'number' || currentStep < 1 || currentStep > steps.length + 1) {
      return res.status(400).json({
        message: `Invalid currentStep. Must be between 1 and ${steps.length + 1}.`
      });
    }

    const purchase = await Purchase.findOne({ purchaseId: id });
    if (!purchase) return res.status(404).json({ message: 'Purchase not found.' });

    purchase.currentStep = currentStep;

    // Determine workflowStage and status:
    if (currentStep > steps.length) {
      purchase.status = 'Completed';
      purchase.workflowStage = 'Purchase Completed';
    } else {
      purchase.status = 'In Progress';
      purchase.workflowStage = steps[currentStep - 1];
    }

    const updatedPurchase = await purchase.save();
    res.status(200).json(updatedPurchase);
  } catch (err) {
    console.error('Error updating step:', err);
    res.status(500).json({ message: 'Failed to update current step.', error: err.message });
  }
});

// DELETE /api/purchases/:id - delete purchase by MongoDB _id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deletedPurchase = await Purchase.findByIdAndDelete(id);

    if (!deletedPurchase) {
      return res.status(404).json({ message: 'Purchase not found.' });
    }

    res.status(200).json({ message: 'Purchase deleted successfully.' });
  } catch (err) {
    console.error('Error deleting purchase:', err);
    res.status(500).json({ message: 'Failed to delete purchase.', error: err.message });
  }
});

module.exports = router;

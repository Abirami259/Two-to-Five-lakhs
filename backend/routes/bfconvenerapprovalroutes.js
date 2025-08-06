const express = require('express');
const router = express.Router();
const BfConvenerApproval = require('../models/bfconvenerapprovalmodels');
const BfMinutesMeeting = require('../models/bfminutesmeetingmodels'); // Import Step 1 model

// PUT /api/bfconvenerapproval/:purchaseId - Update or create (upsert) an approval entry
router.put('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const { items, ...otherData } = req.body;

    // The otherData spread operator will now include the new fields
    // like buyBackValue, approximateCost, budgetAllotted, amountIncurred, and balance
    const updatedApproval = await BfConvenerApproval.findOneAndUpdate(
      { purchaseId },
      {
        ...otherData,
        items, // Update the items array explicitly with client data
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json(updatedApproval);
  } catch (err) {
    console.error('Error saving/updating approval:', err);
    res.status(500).json({ message: 'Failed to save or update approval.', error: err.message });
  }
});

// GET /api/bfconvenerapproval/:purchaseId - Get approval details by purchaseId
// If the items array is empty or missing, fetch items from Step 1 automatically
router.get('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    let approval = await BfConvenerApproval.findOne({ purchaseId });

    if (!approval) {
      // If no approval document exists, we must create a new object with data from minutes meeting
      const minutes = await BfMinutesMeeting.findOne({ purchaseId });
      if (!minutes) {
        return res.status(404).json({ message: 'Convener approval and Minutes meeting not found.' });
      }
      
      const newApprovalData = {
        purchaseId: minutes.purchaseId,
        refNo: minutes.purchaseId,
        date: new Date().toISOString().split('T')[0],
        subject: minutes.subject,
        background: `The Technical Committee met on ${minutes.meetingDate} and recommended to replace the ${minutes.subject}.`,
        items: (minutes.itemsToReplace || []).map((item, index) => ({
          slNo: index + 1,
          itemDescription: item.itemDescription,
          location: item.location,
          basicPrice: 0,
          quantity: item.quantity,
          totalBasicPrice: 0,
          gstValue: 0,
          totalAmount: 0,
        })),
        buyBackScheme: (minutes.committeeRecommendation || '').toLowerCase().includes('buy-back scheme'),
        approvalStatus: 'PENDING',
        isCompleted: false,
        buyBackValue: 0,
        approximateCost: 0,
        budgetAllotted: 0,
        amountIncurred: 0,
        balance: 0
      };
      
      return res.status(200).json(newApprovalData);
    }
    
    // If approval exists, but items are missing, fallback to Step 1 items
    if (!approval.items || approval.items.length === 0) {
      const minutes = await BfMinutesMeeting.findOne({ purchaseId });
      if (minutes && minutes.itemsToReplace && minutes.itemsToReplace.length > 0) {
        approval = approval.toObject();
        approval.items = minutes.itemsToReplace.map((item, index) => ({
          slNo: index + 1,
          itemDescription: item.itemDescription || '',
          location: item.location || '',
          basicPrice: 0,
          quantity: item.quantity || 0,
          totalBasicPrice: 0,
          gstValue: 0,
          totalAmount: 0,
        }));
      }
    }
    
    // Ensure `itemDescription` is populated from the minutes data if it was missed
    if (approval.items && approval.items.length > 0 && !approval.items[0].itemDescription) {
        const minutes = await BfMinutesMeeting.findOne({ purchaseId });
        if (minutes && minutes.itemsToReplace && minutes.itemsToReplace.length > 0) {
            approval.items = approval.items.map((item, index) => {
                const minuteItem = minutes.itemsToReplace[index] || {};
                return {
                    ...item,
                    itemDescription: minuteItem.itemDescription || item.itemDescription,
                    quantity: minuteItem.quantity || item.quantity,
                };
            });
        }
    }

    res.status(200).json(approval);
  } catch (err) {
    console.error('Error getting approval:', err);
    res.status(500).json({ message: 'Failed to retrieve approval.', error: err.message });
  }
});


// Note: I have left out the '/generate/:purchaseId' route as it is not used by the frontend and is redundant with the corrected GET route.

module.exports = router;
const express = require('express');
const router = express.Router();
const BfMinutesMeeting = require('../models/bfminutesmeetingmodels');

// PUT /api/bfminutesmeeting/:purchaseId - Update or create (upsert) an existing minutes meeting entry
router.put('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const {
            subject,
            meetingDate,
            committeeMembers,
            itemsToReplace,
            committeeRecommendation,
            isCompleted,
        } = req.body;

        const updatedData = {
            subject: subject,
            meetingDate: meetingDate,
            committeeMembers: committeeMembers,
            itemsToReplace: itemsToReplace,
            committeeRecommendation: committeeRecommendation,
            isCompleted: isCompleted,
        };

        const minutes = await BfMinutesMeeting.findOneAndUpdate(
            { purchaseId: purchaseId },
            updatedData,
            {
                new: true,
                upsert: true, // This is the key fix: creates the document if it doesn't exist
                runValidators: true,
                setDefaultsOnInsert: true // Use schema defaults on creation
            }
        );

        res.status(200).json(minutes);
    } catch (err) {
        console.error('Error updating minutes meeting:', err);
        res.status(500).json({ message: 'Failed to update minutes meeting.', error: err.message });
    }
});

// GET /api/bfminutesmeeting/:purchaseId - Get minutes meeting details by purchaseId
router.get('/:purchaseId', async (req, res) => {
    try {
        const { purchaseId } = req.params;
        const minutes = await BfMinutesMeeting.findOne({ purchaseId });

        if (!minutes) {
            return res.status(404).json({ message: 'Minutes meeting not found.' });
        }

        res.status(200).json(minutes);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch minutes meeting.', error: err.message });
    }
});

module.exports = router;
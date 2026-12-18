const express = require('express');
const router = express.Router();
const Notice = require('../models/Notice');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', protect, async (req, res) => {
  try {
    const notices = await Notice.find({ pgId: req.pgId, active: true }).sort({ createdAt: -1 });
    res.json({ notices });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch notices.', error: err.message });
  }
});

router.post('/', protect, authorize('owner', 'manager', 'admin'), async (req, res) => {
  try {
    const { title, category, content, priority } = req.body;
    const notice = new Notice({
      pgId: req.pgId,
      title,
      category: category || 'General',
      content,
      priority: priority || 'Normal',
      authorRole: req.user?.role || 'Owner'
    });
    await notice.save();
    res.status(201).json({ message: 'Announcement broadcasted successfully!', notice });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create notice.', error: err.message });
  }
});

router.delete('/:id', protect, authorize('owner', 'admin'), async (req, res) => {
  try {
    await Notice.deleteOne({ _id: req.params.id, pgId: req.pgId });
    res.json({ message: 'Notice deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete notice.', error: err.message });
  }
});

module.exports = router;


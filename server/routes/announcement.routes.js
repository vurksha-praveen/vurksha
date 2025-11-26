const express = require('express');
const router = express.Router();
const announcementController = require('../controllers/announcement.controller');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', announcementController.getActiveAnnouncements);
router.get('/:id', announcementController.getAnnouncementById);
router.post('/:id/view', announcementController.incrementViews);
router.post('/:id/click', announcementController.incrementClicks);

// Admin routes
router.use(protect, authorize('admin'));
router.post('/', upload.single('image'), announcementController.createAnnouncement);
router.put('/:id', upload.single('image'), announcementController.updateAnnouncement);
router.delete('/:id', announcementController.deleteAnnouncement);
router.get('/admin/all', announcementController.getAllAnnouncements);

module.exports = router;

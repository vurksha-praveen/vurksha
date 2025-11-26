const Announcement = require('../models/Announcement');

exports.getActiveAnnouncements = async (req, res, next) => {
  try {
    const now = new Date();
    const announcements = await Announcement.find({
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now }
    }).sort('-priority -createdAt');
    res.status(200).json({ status: 'success', data: announcements });
  } catch (error) {
    next(error);
  }
};

exports.getAnnouncementById = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({ status: 'error', message: 'Announcement not found' });
    }
    res.status(200).json({ status: 'success', data: announcement });
  } catch (error) {
    next(error);
  }
};

exports.createAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json({ status: 'success', data: announcement });
  } catch (error) {
    next(error);
  }
};

exports.updateAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!announcement) {
      return res.status(404).json({ status: 'error', message: 'Announcement not found' });
    }
    res.status(200).json({ status: 'success', data: announcement });
  } catch (error) {
    next(error);
  }
};

exports.deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);
    if (!announcement) {
      return res.status(404).json({ status: 'error', message: 'Announcement not found' });
    }
    res.status(200).json({ status: 'success', message: 'Announcement deleted' });
  } catch (error) {
    next(error);
  }
};

exports.getAllAnnouncements = async (req, res, next) => {
  try {
    const announcements = await Announcement.find().sort('-createdAt');
    res.status(200).json({ status: 'success', data: announcements });
  } catch (error) {
    next(error);
  }
};

exports.incrementViews = async (req, res, next) => {
  try {
    await Announcement.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
    res.status(200).json({ status: 'success' });
  } catch (error) {
    next(error);
  }
};

exports.incrementClicks = async (req, res, next) => {
  try {
    await Announcement.findByIdAndUpdate(req.params.id, { $inc: { clicks: 1 } });
    res.status(200).json({ status: 'success' });
  } catch (error) {
    next(error);
  }
};

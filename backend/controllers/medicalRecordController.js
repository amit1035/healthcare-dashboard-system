const { MedicalRecord } = require('../models');

// Get all medical records for a user
exports.getMedicalRecords = async (req, res) => {
  try {
    const records = await MedicalRecord.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Upload a new medical record
exports.uploadMedicalRecord = async (req, res) => {
  try {
    const { type, description } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const record = new MedicalRecord({
      userId: req.user._id,
      type,
      description,
      fileUrl: req.file.path,
      fileName: req.file.originalname,
      fileSize: req.file.size,
    });

    await record.save();
    res.status(201).json(record);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
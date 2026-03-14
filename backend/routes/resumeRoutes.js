const express = require('express');
const router = express.Router();
const multer = require('multer');
const pdfParse = require('pdf-parse');
const { protect } = require('../middleware/auth');

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files are allowed'));
  },
});

// POST /api/resume/parse
router.post('/parse', protect, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No PDF file uploaded' });
    const data = await pdfParse(req.file.buffer);
    const text = data.text.replace(/\s+/g, ' ').trim();
    res.json({ resumeText: text, pageCount: data.numpages });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

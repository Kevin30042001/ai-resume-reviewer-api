const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { reviewResume } = require('../controllers/reviewController');

// POST /api/review — recibe un PDF y devuelve el análisis
// upload.single('resume') le dice a multer que espere UN archivo con el campo 'resume'
router.post('/review', upload.single('resume'), reviewResume);

module.exports = router;
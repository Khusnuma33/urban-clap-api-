const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');

// Temporary placeholder routes
router.get('/', protect, (req, res) => {
  res.json({ 
    success: true, 
    message: 'Review routes - Coming soon',
    data: []
  });
});

router.post('/', protect, (req, res) => {
  res.json({ 
    success: true, 
    message: 'Create review - Coming soon'
  });
});

module.exports = router;
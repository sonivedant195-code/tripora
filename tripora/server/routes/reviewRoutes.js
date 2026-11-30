const express = require('express');
const router = express.Router();
const { getReviewsByTarget, addReview, voteHelpful } = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

router.get('/:targetId', getReviewsByTarget);
router.post('/', protect, addReview);
router.post('/:id/vote', voteHelpful);

module.exports = router;
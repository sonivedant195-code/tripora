const Review = require('../models/Review');
const Hotel = require('../models/Hotel');
const TouristPlace = require('../models/TouristPlace');

// @desc    Get reviews for a hotel or tourist place with breakdown stats
// @route   GET /api/reviews/:targetId
const getReviewsByTarget = async (req, res, next) => {
  try {
    const { targetId } = req.params;
    const { sortBy = 'recent' } = req.query;

    let sortOptions = { createdAt: -1 };
    if (sortBy === 'highest') sortOptions = { rating: -1, createdAt: -1 };
    else if (sortBy === 'lowest') sortOptions = { rating: 1, createdAt: -1 };
    else if (sortBy === 'helpful') sortOptions = { helpfulVotes: -1, createdAt: -1 };

    const reviews = await Review.find({ targetId })
      .populate('user', 'name profileImage homeCity')
      .sort(sortOptions);

    // Calculate rating distribution
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let totalScore = 0;

    reviews.forEach((r) => {
      const rounded = Math.round(r.rating);
      if (distribution[rounded] !== undefined) {
        distribution[rounded]++;
      }
      totalScore += r.rating;
    });

    const averageRating = reviews.length > 0 ? Number((totalScore / reviews.length).toFixed(1)) : 0;

    res.json({
      success: true,
      count: reviews.length,
      averageRating,
      distribution,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit a review
// @route   POST /api/reviews
const addReview = async (req, res, next) => {
  try {
    const { targetId, targetType, rating, title, comment, visitDate, images } = req.body;

    if (!targetId || !targetType || !rating || !title || !comment) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required review fields (rating, title, comment).',
      });
    }

    // Check if user already reviewed this target
    const existing = await Review.findOne({ user: req.user.id, targetId });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted a review for this location.',
      });
    }

    const review = await Review.create({
      user: req.user.id,
      targetId,
      targetType,
      rating: Number(rating),
      title,
      comment,
      visitDate: visitDate || Date.now(),
      images: images || [],
    });

    // Update target's aggregate rating and review count
    const allReviews = await Review.find({ targetId });
    const avg = Number((allReviews.reduce((acc, curr) => acc + curr.rating, 0) / allReviews.length).toFixed(1));

    if (targetType === 'Hotel') {
      await Hotel.findByIdAndUpdate(targetId, { rating: avg, reviewCount: allReviews.length });
    } else if (targetType === 'TouristPlace') {
      await TouristPlace.findByIdAndUpdate(targetId, { rating: avg, reviewCount: allReviews.length });
    }

    const populated = await Review.findById(review._id).populate('user', 'name profileImage homeCity');

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully!',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Vote helpful on review
// @route   POST /api/reviews/:id/vote
const voteHelpful = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { $inc: { helpfulVotes: 1 } },
      { new: true }
    );
    res.json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getReviewsByTarget,
  addReview,
  voteHelpful,
};
import React, { useState, useEffect } from 'react';
import { Star, ThumbsUp, MessageSquare, AlertCircle, CheckCircle2, User } from 'lucide-react';
import RatingStars from '../common/RatingStars';
import Modal from '../common/Modal';
import { reviewService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

const ReviewSection = ({ targetId, targetType = 'Hotel', onReviewSubmitted = null }) => {
  const { user, isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [distribution, setDistribution] = useState({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
  const [sortBy, setSortBy] = useState('recent');
  const [loading, setLoading] = useState(true);

  // Modal form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await reviewService.getReviews(targetId, sortBy);
      setReviews(res.data.data || []);
      setAverageRating(res.data.averageRating || 0);
      setDistribution(res.data.distribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
    } catch (err) {
      console.error('[ReviewSection] Fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (targetId) {
      fetchReviews();
    }
  }, [targetId, sortBy]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError(null);

      await reviewService.addReview({
        targetId,
        targetType,
        rating,
        title,
        comment,
      });

      setSuccessMsg('Thank you! Your verified review has been submitted.');
      setTimeout(() => {
        setIsModalOpen(false);
        setSuccessMsg(null);
        setTitle('');
        setComment('');
        fetchReviews();
        if (onReviewSubmitted) onReviewSubmitted();
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVote = async (reviewId) => {
    try {
      await reviewService.voteHelpful(reviewId);
      setReviews((prev) =>
        prev.map((r) => (r._id === reviewId ? { ...r, helpfulVotes: (r.helpfulVotes || 0) + 1 } : r))
      );
    } catch (err) {
      console.error('[ReviewSection] Vote error:', err.message);
    }
  };

  const totalCount = reviews.length;

  return (
    <div className="space-y-8">
      {/* Review Summary Breakdown Header */}
      <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Big Rating Block */}
        <div className="flex items-center gap-5 text-center sm:text-left">
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-soft-sm">
            <span className="text-4xl font-black text-slate-900">{averageRating.toFixed(1)}</span>
            <span className="text-xs text-slate-400 block mt-0.5">out of 5</span>
          </div>
          <div>
            <RatingStars rating={averageRating} size="md" />
            <p className="text-xs text-slate-500 font-medium mt-1">
              Based on {totalCount.toLocaleString()} community review{totalCount === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        {/* Rating Distribution Bars */}
        <div className="w-full md:w-64 space-y-1.5 text-xs">
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = distribution[stars] || 0;
            const percent = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
            return (
              <div key={stars} className="flex items-center gap-2">
                <span className="w-4 font-bold text-slate-700">{stars}★</span>
                <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all duration-500"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <span className="w-8 text-right text-[11px] text-slate-400">{count}</span>
              </div>
            );
          })}
        </div>

        {/* Action Button */}
        <div>
          {isAuthenticated ? (
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-soft-sm transition-all"
            >
              Write a Review
            </button>
          ) : (
            <Link
              to="/login"
              className="px-5 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs transition-all inline-block text-center"
            >
              Sign In to Review
            </Link>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <h4 className="text-sm font-bold text-slate-900">Guest Experiences</h4>
        <div className="flex gap-2 text-xs">
          {[
            { id: 'recent', label: 'Most Recent' },
            { id: 'highest', label: 'Highest Rated' },
            { id: 'helpful', label: 'Most Helpful' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSortBy(tab.id)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                sortBy === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="text-center py-10 bg-slate-50 rounded-2xl border border-slate-100">
            <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">No reviews submitted yet.</p>
            <p className="text-xs text-slate-400">Be the first to share your experience with fellow travelers!</p>
          </div>
        ) : (
          reviews.map((r) => (
            <div key={r._id} className="p-5 rounded-2xl border border-slate-100 bg-white shadow-soft-sm space-y-2.5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={r.user?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'}
                    alt={r.user?.name}
                    className="w-9 h-9 rounded-full object-cover ring-2 ring-slate-100"
                  />
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">{r.user?.name || 'Verified Explorer'}</h5>
                    <p className="text-[11px] text-slate-400">{r.user?.homeCity || 'India'}</p>
                  </div>
                </div>

                <div className="text-right">
                  <RatingStars rating={r.rating} size="xs" />
                  <span className="text-[11px] text-slate-400 mt-0.5 block">
                    {new Date(r.createdAt || r.visitDate).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <h6 className="text-sm font-bold text-slate-800">{r.title}</h6>
              <p className="text-xs text-slate-600 leading-relaxed">{r.comment}</p>

              <div className="pt-2 flex items-center justify-between text-xs text-slate-400">
                <button
                  onClick={() => handleVote(r._id)}
                  className="flex items-center gap-1.5 hover:text-teal-600 transition-colors"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>Helpful ({r.helpfulVotes || 0})</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Review Submission Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Review this ${targetType === 'Hotel' ? 'Hotel' : 'Attraction'}`}
      >
        {successMsg ? (
          <div className="text-center py-6 space-y-2">
            <CheckCircle2 className="w-12 h-12 text-teal-600 mx-auto" />
            <h4 className="text-base font-bold text-slate-900">{successMsg}</h4>
          </div>
        ) : (
          <form onSubmit={handleSubmitReview} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Your Overall Rating
              </label>
              <RatingStars rating={rating} size="md" interactive onRate={setRating} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Review Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Summarize your visit in one sentence..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Detailed Feedback</label>
              <textarea
                required
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What did you love? Any tips on timing, tickets, food, or cleanliness?"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-xs"
              >
                {submitting ? 'Submitting...' : 'Post Review'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default ReviewSection;
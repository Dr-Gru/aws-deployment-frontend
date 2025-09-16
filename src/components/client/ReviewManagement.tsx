import React, { useState, useEffect } from 'react';
import { reviewsService, Review, CreateReviewData } from '@/services/reviewsService';
import { useAuth } from '@/contexts/AuthContext';

const ReviewManagement: React.FC = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newReview, setNewReview] = useState<CreateReviewData>({
    serviceId: '',
    appointmentId: '',
    clientId: '',
    vendorId: '',
    rating: 5,
    reviewText: '',
  });

  useEffect(() => {
    if (user) {
      fetchUserReviews();
    }
  }, [user]);

  const fetchUserReviews = async () => {
    if (!user) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await reviewsService.getReviewsByClientId(user.id);
      if (response.success) {
        setReviews(response.data.reviews);
      } else {
        setError(response.error || 'Failed to fetch reviews');
      }
    } catch (err) {
      setError('An error occurred while fetching reviews');
      console.error('Error fetching reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      const reviewData = {
        ...newReview,
        clientId: user.id,
      };

      const response = await reviewsService.createReview(reviewData);
      if (response.success) {
        setReviews([response.data, ...reviews]);
        setNewReview({
          serviceId: '',
          appointmentId: '',
          clientId: '',
          vendorId: '',
          rating: 5,
          reviewText: '',
        });
        setShowCreateForm(false);
      } else {
        setError(response.error || 'Failed to create review');
      }
    } catch (err) {
      setError('An error occurred while creating review');
      console.error('Error creating review:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <span
        key={index}
        className={`text-lg ${
          index < rating ? 'text-yellow-400' : 'text-gray-300'
        }`}
      >
        ★
      </span>
    ));
  };

  if (loading && reviews.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">My Reviews</h2>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          {showCreateForm ? 'Cancel' : 'Write Review'}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {showCreateForm && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Write a Review</h3>
          <form onSubmit={handleCreateReview} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Service ID
              </label>
              <input
                type="text"
                value={newReview.serviceId}
                onChange={(e) => setNewReview({ ...newReview, serviceId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Appointment ID
              </label>
              <input
                type="text"
                value={newReview.appointmentId}
                onChange={(e) => setNewReview({ ...newReview, appointmentId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Vendor ID
              </label>
              <input
                type="text"
                value={newReview.vendorId}
                onChange={(e) => setNewReview({ ...newReview, vendorId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rating
              </label>
              <div className="flex space-x-1">
                {Array.from({ length: 5 }, (_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setNewReview({ ...newReview, rating: index + 1 })}
                    className={`text-2xl ${
                      index < newReview.rating ? 'text-yellow-400' : 'text-gray-300'
                    } hover:text-yellow-400`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Review Text
              </label>
              <textarea
                value={newReview.reviewText}
                onChange={(e) => setNewReview({ ...newReview, reviewText: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={4}
                placeholder="Share your experience..."
              />
            </div>
            
            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Submitting...' : 'Submit Review'}
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No reviews found. Write your first review to get started.
          </div>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {review.service?.name || 'Service Review'}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {review.vendor?.businessName || review.vendor?.fullName || 'Vendor'}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="flex">
                    {renderStars(review.rating)}
                  </div>
                  <span className="text-sm text-gray-500">
                    {review.rating}/5
                  </span>
                </div>
              </div>
              
              {review.reviewText && (
                <p className="text-gray-700 mb-4">{review.reviewText}</p>
              )}
              
              <div className="flex justify-between items-center text-sm text-gray-500">
                <span>Reviewed: {new Date(review.createdAt).toLocaleDateString()}</span>
                {review.appointment && (
                  <span>Appointment: {new Date(review.appointment.appointmentDate).toLocaleDateString()}</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReviewManagement;



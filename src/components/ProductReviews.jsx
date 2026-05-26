import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar as faStarSolid } from "@fortawesome/free-solid-svg-icons";
import { faStar as faStarEmpty } from "@fortawesome/free-regular-svg-icons";

const ProductReviews = ({ productId }) => {
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { isAuthenticated, user } = useContext(AuthContext);

  const fetchReviews = async () => {
    try {
      const response = await api.get(`/products/${productId}/reviews`);
      setReviews(response.data);
    } catch (err) {
      console.error("Failed to load reviews", err);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await api.post(`/products/${productId}/reviews`, {
        rating,
        comment: comment.trim() === "" ? null : comment,
      });
      setComment("");
      setRating(5);
      fetchReviews(); // Refresh the list to show the new review
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to submit review.");
    } finally {
      setLoading(false);
    }
  };

  // Calculate average rating
  const averageRating = reviews.length
    ? (
        reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length
      ).toFixed(1)
    : 0;

  // Check if the current user has already left a review
  const hasReviewed =
    isAuthenticated && reviews.some((r) => r.user.id === user?.id);

  return (
    <div className="mt-12 bg-white dark:bg-gray-800 rounded-xl p-6 md:p-8 shadow-sm border border-gray-200 dark:border-gray-700">
      {/* Header & Average Stats */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 border-b dark:border-gray-700 pb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Customer Reviews
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
          </p>
        </div>

        {reviews.length > 0 && (
          <div className="flex items-center gap-3 mt-4 md:mt-0 bg-gray-50 dark:bg-gray-900 px-4 py-2 rounded-lg">
            <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
              {averageRating}
            </span>
            <div className="flex text-yellow-400">
              {[...Array(5)].map((_, i) => (
                <FontAwesomeIcon
                  key={i}
                  icon={
                    i < Math.round(averageRating) ? faStarSolid : faStarEmpty
                  }
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Review Submission Form */}
      {isAuthenticated ? (
        !hasReviewed ? (
          <form
            onSubmit={handleSubmit}
            className="mb-10 bg-gray-50 dark:bg-gray-900 p-6 rounded-xl border border-gray-100 dark:border-gray-700"
          >
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
              Write a Review
            </h3>

            {error && <div className="text-red-500 text-sm mb-4">{error}</div>}

            <div className="mb-4">
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
                Rating
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="text-2xl focus:outline-none transition-transform hover:scale-110 cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={star <= rating ? faStarSolid : faStarEmpty}
                      className={
                        star <= rating
                          ? "text-yellow-400"
                          : "text-gray-300 dark:text-gray-600"
                      }
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
                Comment (Optional)
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows="3"
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="What did you like or dislike?"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        ) : (
          <div className="mb-10 bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 p-4 rounded-lg text-center">
            You have already reviewed this product. Thank you for your feedback!
          </div>
        )
      ) : (
        <div className="mb-10 bg-gray-50 dark:bg-gray-900 p-4 rounded-lg text-center text-gray-600 dark:text-gray-400">
          Please log in to leave a review.
        </div>
      )}

      {/* Review List */}
      <div className="space-y-6">
        {reviews.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-4">
            No reviews yet. Be the first to review this product!
          </p>
        ) : (
          reviews.map((review) => (
            <div
              key={review.id}
              className="border-b border-gray-100 dark:border-gray-700 pb-6 last:border-0 last:pb-0"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  {review.user.profile_image_url ? (
                    <img
                      src={review.user.profile_image_url}
                      alt="User"
                      className="w-10 h-10 rounded-full object-cover border border-gray-200"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
                      {review.user.first_name?.charAt(0) || "U"}
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {review.user.first_name} {review.user.last_name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(review.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex text-yellow-400 text-sm">
                  {[...Array(5)].map((_, i) => (
                    <FontAwesomeIcon
                      key={i}
                      icon={i < review.rating ? faStarSolid : faStarEmpty}
                    />
                  ))}
                </div>
              </div>

              {review.comment && (
                <p className="text-gray-700 dark:text-gray-300 mt-2 ml-13">
                  {review.comment}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ProductReviews;

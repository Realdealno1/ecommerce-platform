import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useUser } from '@clerk/clerk-react';
import { FiStar, FiHeart, FiShoppingCart, FiTruck } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../utils/axios';
import { setCart } from '../store/slices/cartSlice';
import Loader from '../components/common/Loader';

function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isSignedIn } = useUser();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/products/${id}`)
      .then(({ data }) => setProduct(data))
      .catch(() => toast.error('Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!isSignedIn) return navigate('/login');
    try {
      const { data } = await api.post('/cart', { productId: id, quantity: 1 });
      dispatch(setCart(data));
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    }
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/cart');
  };

  const handleWishlist = async () => {
    if (!isSignedIn) return navigate('/login');
    try {
      const { data } = await api.post(`/wishlist/${id}`);
      toast.success(data.added ? 'Added to wishlist' : 'Removed from wishlist');
    } catch {
      toast.error('Something went wrong');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isSignedIn) return navigate('/login');
    if (!review.comment.trim()) return toast.error('Please write a comment');
    setSubmitting(true);
    try {
      await api.post(`/products/${id}/reviews`, review);
      toast.success('Review submitted!');
      const { data } = await api.get(`/products/${id}`);
      setProduct(data);
      setReview({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader />;
  if (!product) return <div className="text-center py-20 text-gray-400">Product not found</div>;

  const discountedPrice = product.discountPercent
    ? Math.round(product.price * (1 - product.discountPercent / 100))
    : product.price;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">
      {/* Product Main Section */}
      <div className="bg-white rounded shadow-sm p-6 flex flex-col md:flex-row gap-8">
        {/* Images */}
        <div className="md:w-2/5 space-y-3">
          <div className="border rounded h-80 flex items-center justify-center bg-gray-50 overflow-hidden">
            {product.images?.length > 0 ? (
              <img src={product.images[activeImage]} alt={product.name} className="h-full w-full object-contain" />
            ) : (
              <div className="text-8xl">📦</div>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`w-16 h-16 border-2 rounded overflow-hidden shrink-0 ${i === activeImage ? 'border-[#2874f0]' : 'border-gray-200'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
          <div className="flex gap-3 mt-4">
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="flex-1 flex items-center justify-center gap-2 bg-[#ff9f00] text-white py-3 rounded font-semibold hover:bg-yellow-500 disabled:opacity-50"
            >
              <FiShoppingCart /> Add to Cart
            </button>
            <button
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              className="flex-1 flex items-center justify-center gap-2 bg-[#fb641b] text-white py-3 rounded font-semibold hover:bg-orange-600 disabled:opacity-50"
            >
              Buy Now
            </button>
          </div>
          <button onClick={handleWishlist} className="w-full flex items-center justify-center gap-2 border border-gray-300 py-2.5 rounded text-gray-600 hover:bg-gray-50">
            <FiHeart /> Wishlist
          </button>
        </div>

        {/* Details */}
        <div className="flex-1 space-y-4">
          <div>
            <p className="text-sm text-gray-500">{product.brand}</p>
            <h1 className="text-xl font-semibold text-gray-800">{product.name}</h1>
          </div>

          {product.rating > 0 && (
            <div className="flex items-center gap-2">
              <span className="bg-green-600 text-white px-2 py-0.5 rounded text-sm flex items-center gap-1">
                {product.rating.toFixed(1)} <FiStar size={12} />
              </span>
              <span className="text-sm text-gray-500">{product.numReviews} ratings</span>
            </div>
          )}

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-gray-900">₹{discountedPrice.toLocaleString('en-IN')}</span>
            {product.discountPercent > 0 && (
              <>
                <span className="text-lg text-gray-400 line-through">₹{product.price.toLocaleString('en-IN')}</span>
                <span className="text-green-600 font-semibold">{product.discountPercent}% off</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <FiTruck className="text-green-600" />
            <span>Free delivery on orders above ₹499</span>
          </div>

          <div>
            <span className={`text-sm font-semibold ${product.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
              {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
            </span>
          </div>

          <div>
            <h3 className="font-semibold text-gray-700 mb-1">Description</h3>
            <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
          </div>

          {product.variants?.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">Variants</h3>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, i) => (
                  <span key={i} className="border border-gray-300 rounded px-3 py-1 text-sm">
                    {v.name}: {v.value}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <div className="bg-white rounded shadow-sm p-6 space-y-6">
        <h2 className="text-lg font-semibold text-gray-800">Ratings & Reviews</h2>

        {product.reviews.length === 0 ? (
          <p className="text-gray-400 text-sm">No reviews yet. Be the first to review!</p>
        ) : (
          <div className="space-y-4">
            {product.reviews.map((r) => (
              <div key={r._id} className="border-b pb-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="bg-green-600 text-white px-2 py-0.5 rounded text-xs flex items-center gap-0.5">
                    {r.rating} <FiStar size={10} />
                  </span>
                  <span className="font-medium text-sm text-gray-800">{r.name}</span>
                </div>
                <p className="text-sm text-gray-600">{r.comment}</p>
              </div>
            ))}
          </div>
        )}

        {/* Add Review Form */}
        {isSignedIn && (
          <form onSubmit={handleReviewSubmit} className="border-t pt-4 space-y-3">
            <h3 className="font-semibold text-gray-700">Write a Review</h3>
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600">Rating:</label>
              <select
                value={review.rating}
                onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}
                className="border rounded px-2 py-1 text-sm outline-none"
              >
                {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} ★</option>)}
              </select>
            </div>
            <textarea
              value={review.comment}
              onChange={(e) => setReview({ ...review, comment: e.target.value })}
              placeholder="Share your experience with this product..."
              rows={3}
              className="w-full border rounded px-3 py-2 text-sm outline-none focus:border-[#2874f0] resize-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="bg-[#2874f0] text-white px-6 py-2 rounded text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default ProductDetailPage;

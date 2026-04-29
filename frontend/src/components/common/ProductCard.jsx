import { Link } from 'react-router-dom';
import { FiHeart, FiStar } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../../utils/axios';

function ProductCard({ product }) {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const discountedPrice = product.discountPercent
    ? Math.round(product.price * (1 - product.discountPercent / 100))
    : product.price;

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please login to add to wishlist');
    try {
      const { data } = await api.post(`/wishlist/${product._id}`);
      toast.success(data.added ? 'Added to wishlist' : 'Removed from wishlist');
    } catch {
      toast.error('Something went wrong');
    }
  };

  return (
    <Link
      to={`/products/${product._id}`}
      className="bg-white rounded shadow-sm hover:shadow-md transition p-3 flex flex-col group relative"
    >
      {/* Wishlist button */}
      <button
        onClick={handleWishlist}
        className="absolute top-2 right-2 z-10 bg-white rounded-full p-1 shadow text-gray-400 hover:text-red-500"
      >
        <FiHeart size={16} />
      </button>

      {/* Discount badge */}
      {product.discountPercent > 0 && (
        <span className="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-1.5 py-0.5 rounded">
          {product.discountPercent}% off
        </span>
      )}

      {/* Product image */}
      <div className="h-44 flex items-center justify-center bg-gray-50 rounded mb-3 overflow-hidden">
        {product.images?.length > 0 ? (
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-contain"
            loading="lazy"
          />
        ) : (
          <div className="text-gray-300 text-5xl">📦</div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 space-y-1">
        <p className="text-sm text-gray-800 font-medium line-clamp-2 leading-snug">{product.name}</p>

        {product.rating > 0 && (
          <div className="flex items-center gap-1">
            <span className="bg-green-600 text-white text-xs px-1.5 py-0.5 rounded flex items-center gap-0.5">
              {product.rating.toFixed(1)} <FiStar size={10} />
            </span>
            <span className="text-xs text-gray-400">({product.numReviews})</span>
          </div>
        )}

        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-bold text-gray-900">₹{discountedPrice.toLocaleString('en-IN')}</span>
          {product.discountPercent > 0 && (
            <span className="text-xs text-gray-400 line-through">₹{product.price.toLocaleString('en-IN')}</span>
          )}
        </div>

        {product.stock === 0 && (
          <p className="text-xs text-red-500 font-medium">Out of Stock</p>
        )}
      </div>
    </Link>
  );
}

export default ProductCard;

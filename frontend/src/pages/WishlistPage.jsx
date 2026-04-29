import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../utils/axios';
import ProductCard from '../components/common/ProductCard';
import Loader from '../components/common/Loader';

function WishlistPage() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    api.get('/wishlist')
      .then(({ data }) => setWishlist(data))
      .catch(() => toast.error('Failed to load wishlist'))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-xl font-semibold text-gray-800 mb-6">My Wishlist ({wishlist.length})</h1>
      {wishlist.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">💛</div>
          <p className="text-lg text-gray-600 mb-2">Your wishlist is empty</p>
          <p className="text-sm text-gray-400 mb-6">Save items you love by clicking the heart icon.</p>
          <button onClick={() => navigate('/products')} className="bg-[#2874f0] text-white px-8 py-3 rounded font-semibold hover:bg-blue-700">
            Explore Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {wishlist.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default WishlistPage;

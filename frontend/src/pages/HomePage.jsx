import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/axios';
import ProductCard from '../components/common/ProductCard';
import ProductSkeleton from '../components/common/ProductSkeleton';
import PageTitle from '../components/common/PageTitle';

const CATEGORIES = [
  { name: 'Electronics', emoji: '📱' },
  { name: 'Footwear', emoji: '👟' },
  { name: 'Clothing', emoji: '👕' },
  { name: 'Books', emoji: '📚' },
  { name: 'Home', emoji: '🏠' },
  { name: 'Beauty', emoji: '💄' },
  { name: 'Sports', emoji: '⚽' },
  { name: 'Toys', emoji: '🧸' },
];

function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/products?limit=8')
      .then(({ data }) => setProducts(data.products))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">
      <PageTitle title="Home" />
      {/* Hero Banner */}
      <div className="bg-linear-to-r from-[#2874f0] to-[#0050c8] rounded-lg p-10 text-white text-center">
        <h1 className="text-4xl font-bold mb-3">Welcome to ShopEase</h1>
        <p className="text-lg mb-6 opacity-90">Millions of products. Best prices. Fast delivery.</p>
        <Link
          to="/products"
          className="bg-[#fb641b] text-white px-8 py-3 rounded font-semibold hover:bg-orange-600 inline-block"
        >
          Shop Now
        </Link>
      </div>

      {/* Categories */}
      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Shop by Category</h2>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              onClick={() => navigate(`/products?category=${cat.name}`)}
              className="bg-white rounded-lg shadow-sm p-3 flex flex-col items-center gap-1 hover:shadow-md transition text-center"
            >
              <span className="text-2xl">{cat.emoji}</span>
              <span className="text-xs text-gray-600 font-medium">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Featured Products */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Featured Products</h2>
          <Link to="/products" className="text-[#2874f0] text-sm hover:underline">
            View All →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-lg">No products yet.</p>
            <p className="text-sm mt-1">Products added by sellers will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiTrash2, FiMinus, FiPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../utils/axios';
import { setCart } from '../store/slices/cartSlice';
import Loader from '../components/common/Loader';
import PageTitle from '../components/common/PageTitle';

function CartPage() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCart = async () => {
    try {
      const { data } = await api.get('/cart');
      setCartItems(data);
      dispatch(setCart(data));
    } catch {
      toast.error('Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchCart();
  }, [user]);

  const handleQuantity = async (productId, quantity) => {
    try {
      const { data } = await api.put(`/cart/${productId}`, { quantity });
      setCartItems(data);
      dispatch(setCart(data));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    }
  };

  const handleRemove = async (productId) => {
    try {
      const { data } = await api.delete(`/cart/${productId}`);
      setCartItems(data);
      dispatch(setCart(data));
      toast.success('Item removed');
    } catch {
      toast.error('Failed to remove item');
    }
  };

  if (loading) return <Loader />;

  const subtotal = cartItems.reduce((acc, item) => {
    const price = item.product?.discountPercent
      ? Math.round(item.product.price * (1 - item.product.discountPercent / 100))
      : item.product?.price || 0;
    return acc + price * item.quantity;
  }, 0);

  const shipping = subtotal >= 499 ? 0 : 40;
  const total = subtotal + shipping;

  if (cartItems.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-xl font-semibold text-gray-700 mb-2">Your cart is empty</h2>
        <p className="text-gray-400 mb-6">Add items to it now.</p>
        <Link to="/products" className="bg-[#2874f0] text-white px-8 py-3 rounded font-semibold hover:bg-blue-700">
          Shop Now
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col lg:flex-row gap-6">
      {/* Cart Items */}
      <div className="flex-1 space-y-3">
        <PageTitle title="My Cart" />
      <h1 className="text-xl font-semibold text-gray-800 mb-4">My Cart ({cartItems.length} items)</h1>
        {cartItems.map((item) => {
          if (!item.product) return null;
          const price = item.product.discountPercent
            ? Math.round(item.product.price * (1 - item.product.discountPercent / 100))
            : item.product.price;

          return (
            <div key={item.product._id} className="bg-white rounded shadow-sm p-4 flex gap-4">
              <Link to={`/products/${item.product._id}`} className="w-24 h-24 shrink-0 border rounded flex items-center justify-center bg-gray-50 overflow-hidden">
                {item.product.images?.[0]
                  ? <img src={item.product.images[0]} alt={item.product.name} className="h-full w-full object-contain" />
                  : <span className="text-3xl">📦</span>}
              </Link>
              <div className="flex-1 space-y-1">
                <Link to={`/products/${item.product._id}`} className="text-sm font-medium text-gray-800 hover:text-[#2874f0] line-clamp-2">
                  {item.product.name}
                </Link>
                <p className="font-bold text-gray-900">₹{(price * item.quantity).toLocaleString('en-IN')}</p>
                {item.product.discountPercent > 0 && (
                  <p className="text-xs text-green-600">{item.product.discountPercent}% off applied</p>
                )}
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex items-center border rounded overflow-hidden">
                    <button onClick={() => handleQuantity(item.product._id, item.quantity - 1)} className="px-2 py-1 bg-gray-100 hover:bg-gray-200">
                      <FiMinus size={12} />
                    </button>
                    <span className="px-3 py-1 text-sm font-medium">{item.quantity}</span>
                    <button onClick={() => handleQuantity(item.product._id, item.quantity + 1)} className="px-2 py-1 bg-gray-100 hover:bg-gray-200">
                      <FiPlus size={12} />
                    </button>
                  </div>
                  <button onClick={() => handleRemove(item.product._id)} className="text-gray-400 hover:text-red-500 flex items-center gap-1 text-sm">
                    <FiTrash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Price Summary */}
      <div className="lg:w-80">
        <div className="bg-white rounded shadow-sm p-4 sticky top-20 space-y-3">
          <h2 className="font-semibold text-gray-500 uppercase text-xs tracking-wider border-b pb-2">Price Details</h2>
          <div className="flex justify-between text-sm text-gray-700">
            <span>Price ({cartItems.length} items)</span>
            <span>₹{subtotal.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-700">
            <span>Delivery Charges</span>
            <span className={shipping === 0 ? 'text-green-600' : ''}>
              {shipping === 0 ? 'FREE' : `₹${shipping}`}
            </span>
          </div>
          <div className="flex justify-between font-bold text-gray-900 border-t pt-3">
            <span>Total Amount</span>
            <span>₹{total.toLocaleString('en-IN')}</span>
          </div>
          <button
            onClick={() => navigate('/checkout')}
            className="w-full bg-[#fb641b] text-white py-3 rounded font-semibold hover:bg-orange-600"
          >
            Place Order
          </button>
        </div>
      </div>
    </div>
  );
}

export default CartPage;

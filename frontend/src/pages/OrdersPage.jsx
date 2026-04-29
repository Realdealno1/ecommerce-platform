import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../utils/axios';
import Loader from '../components/common/Loader';

const STATUS_COLORS = {
  placed: 'bg-blue-100 text-blue-700',
  confirmed: 'bg-indigo-100 text-indigo-700',
  shipped: 'bg-yellow-100 text-yellow-700',
  out_for_delivery: 'bg-orange-100 text-orange-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

function OrdersPage() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    api.get('/orders/my')
      .then(({ data }) => setOrders(data))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <Loader />;

  if (orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="text-6xl mb-4">📦</div>
        <h2 className="text-xl font-semibold text-gray-700 mb-2">No orders yet</h2>
        <p className="text-gray-400 mb-6">Your orders will appear here after you place them.</p>
        <Link to="/products" className="bg-[#2874f0] text-white px-8 py-3 rounded font-semibold hover:bg-blue-700">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
      <h1 className="text-xl font-semibold text-gray-800 mb-4">My Orders</h1>
      {orders.map((order) => (
        <div key={order._id} className="bg-white rounded shadow-sm p-4 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <p className="text-xs text-gray-400">Order ID: {order._id}</p>
              <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${STATUS_COLORS[order.status] || ''}`}>
              {order.status.replace(/_/g, ' ')}
            </span>
          </div>

          <div className="flex gap-3 flex-wrap">
            {order.items.slice(0, 3).map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-gray-700">
                {item.image && <img src={item.image} alt={item.name} className="w-10 h-10 object-contain border rounded" />}
                <span className="line-clamp-1 max-w-30">{item.name}</span>
                <span className="text-gray-400">×{item.quantity}</span>
              </div>
            ))}
            {order.items.length > 3 && <span className="text-xs text-gray-400">+{order.items.length - 3} more</span>}
          </div>

          <div className="flex items-center justify-between border-t pt-3">
            <span className="font-bold text-gray-900">₹{order.totalPrice.toLocaleString('en-IN')}</span>
            <Link
              to={`/orders/${order._id}`}
              className="text-[#2874f0] text-sm font-semibold hover:underline"
            >
              View Details →
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}

export default OrdersPage;

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import toast from 'react-hot-toast';
import api from '../../utils/axios';
import Loader from '../../components/common/Loader';

const STATUSES = ['placed', 'confirmed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];

const STATUS_COLORS = {
  placed: 'bg-blue-100 text-blue-700',
  confirmed: 'bg-indigo-100 text-indigo-700',
  shipped: 'bg-yellow-100 text-yellow-700',
  out_for_delivery: 'bg-orange-100 text-orange-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

function AdminOrders() {
  const { isSignedIn, user: clerkUser } = useUser();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    if (!isSignedIn || clerkUser?.publicMetadata?.role !== 'admin') { navigate('/'); return; }
    api.get('/orders')
      .then(({ data }) => setOrders(data))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, [isSignedIn, clerkUser]);

  const handleStatusChange = async (orderId, status) => {
    setUpdating(orderId);
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { status });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data : o)));
      toast.success('Status updated');
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdating(null);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-4">
      <h1 className="text-xl font-bold text-gray-800">All Orders ({orders.length})</h1>

      <div className="bg-white rounded shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="border-b text-gray-500">
            <tr>
              <th className="p-3">Order ID</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Date</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Payment</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id} className="border-b last:border-0 hover:bg-gray-50">
                <td className="p-3 text-gray-400 text-xs">{order._id.slice(-8)}</td>
                <td className="p-3">{order.user?.name || 'N/A'}</td>
                <td className="p-3 text-gray-500 text-xs">
                  {new Date(order.createdAt).toLocaleDateString('en-IN')}
                </td>
                <td className="p-3 font-medium">₹{order.totalPrice.toLocaleString('en-IN')}</td>
                <td className="p-3">
                  <span className={order.isPaid ? 'text-green-600' : 'text-orange-500'}>
                    {order.isPaid ? 'Paid' : order.paymentMethod === 'cod' ? 'COD' : 'Pending'}
                  </span>
                </td>
                <td className="p-3">
                  <select
                    value={order.status}
                    disabled={updating === order._id}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    className={`text-xs font-semibold px-2 py-1 rounded border-0 outline-none cursor-pointer ${STATUS_COLORS[order.status]}`}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && (
          <p className="text-center py-10 text-gray-400">No orders yet.</p>
        )}
      </div>
    </div>
  );
}

export default AdminOrders;

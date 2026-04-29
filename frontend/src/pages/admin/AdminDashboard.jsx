import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { FiPackage, FiShoppingBag, FiUsers, FiDollarSign } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../utils/axios';
import Loader from '../../components/common/Loader';

function AdminDashboard() {
  const { isSignedIn, user: clerkUser } = useUser();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSignedIn || clerkUser?.publicMetadata?.role !== 'admin') { navigate('/'); return; }
    Promise.all([api.get('/orders'), api.get('/products?limit=100')])
      .then(([ordersRes, productsRes]) => {
        setOrders(ordersRes.data);
        setProducts(productsRes.data.products);
      })
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, [isSignedIn, clerkUser]);

  if (loading) return <Loader />;

  const totalRevenue = orders
    .filter((o) => o.isPaid)
    .reduce((acc, o) => acc + o.totalPrice, 0);

  const stats = [
    { label: 'Total Orders', value: orders.length, icon: <FiPackage size={22} />, color: 'bg-blue-100 text-blue-600' },
    { label: 'Total Products', value: products.length, icon: <FiShoppingBag size={22} />, color: 'bg-purple-100 text-purple-600' },
    { label: 'Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, icon: <FiDollarSign size={22} />, color: 'bg-green-100 text-green-600' },
    { label: 'Pending Orders', value: orders.filter((o) => o.status === 'placed').length, icon: <FiUsers size={22} />, color: 'bg-orange-100 text-orange-600' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
        <div className="flex gap-3">
          <Link to="/admin/products" className="bg-[#2874f0] text-white px-4 py-2 rounded text-sm font-semibold hover:bg-blue-700">
            Manage Products
          </Link>
          <Link to="/admin/orders" className="bg-[#fb641b] text-white px-4 py-2 rounded text-sm font-semibold hover:bg-orange-600">
            Manage Orders
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded shadow-sm p-5 flex items-center gap-4">
            <div className={`p-3 rounded-full ${stat.color}`}>{stat.icon}</div>
            <div>
              <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
              <p className="text-xs text-gray-500">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-800">Recent Orders</h2>
          <Link to="/admin/orders" className="text-[#2874f0] text-sm hover:underline">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-gray-500 border-b">
                <th className="pb-2 pr-4">Order ID</th>
                <th className="pb-2 pr-4">Customer</th>
                <th className="pb-2 pr-4">Amount</th>
                <th className="pb-2 pr-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 5).map((order) => (
                <tr key={order._id} className="border-b last:border-0">
                  <td className="py-2 pr-4 text-gray-400 text-xs">{order._id.slice(-8)}</td>
                  <td className="py-2 pr-4">{order.user?.name || 'N/A'}</td>
                  <td className="py-2 pr-4 font-medium">₹{order.totalPrice.toLocaleString('en-IN')}</td>
                  <td className="py-2 pr-4">
                    <span className="capitalize text-xs bg-gray-100 px-2 py-0.5 rounded">
                      {order.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;

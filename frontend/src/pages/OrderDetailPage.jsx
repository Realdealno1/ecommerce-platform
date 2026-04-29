import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../utils/axios';
import Loader from '../components/common/Loader';

const STEPS = ['placed', 'confirmed', 'shipped', 'out_for_delivery', 'delivered'];

const STATUS_LABELS = {
  placed: 'Order Placed',
  confirmed: 'Confirmed',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

function OrderDetailPage() {
  const { id } = useParams();
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    api.get(`/orders/${id}`)
      .then(({ data }) => setOrder(data))
      .catch(() => toast.error('Order not found'))
      .finally(() => setLoading(false));
  }, [id, user]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      const { data } = await api.put(`/orders/${id}/cancel`);
      setOrder(data.order);
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel this order');
    }
  };

  if (loading) return <Loader />;
  if (!order) return <div className="text-center py-20 text-gray-400">Order not found</div>;

  const currentStep = STEPS.indexOf(order.status);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      {/* Header */}
      <div className="bg-white rounded shadow-sm p-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h1 className="text-lg font-semibold text-gray-800">Order Details</h1>
            <p className="text-xs text-gray-400 mt-0.5">ID: {order._id}</p>
            <p className="text-xs text-gray-400">
              Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          {['placed', 'confirmed'].includes(order.status) && (
            <button onClick={handleCancel} className="text-red-500 border border-red-300 px-4 py-1.5 rounded text-sm hover:bg-red-50">
              Cancel Order
            </button>
          )}
        </div>
      </div>

      {/* Tracking Timeline */}
      {order.status !== 'cancelled' ? (
        <div className="bg-white rounded shadow-sm p-5">
          <h2 className="font-semibold text-gray-700 mb-5">Order Tracking</h2>
          <div className="flex items-center justify-between relative">
            <div className="absolute top-4 left-0 right-0 h-1 bg-gray-200 z-0">
              <div
                className="h-full bg-[#2874f0] transition-all"
                style={{ width: currentStep >= 0 ? `${(currentStep / (STEPS.length - 1)) * 100}%` : '0%' }}
              />
            </div>
            {STEPS.map((step, i) => (
              <div key={step} className="flex flex-col items-center z-10 flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${i <= currentStep ? 'bg-[#2874f0] text-white' : 'bg-gray-200 text-gray-400'}`}>
                  {i < currentStep ? '✓' : i + 1}
                </div>
                <p className={`text-xs mt-1.5 text-center ${i <= currentStep ? 'text-[#2874f0] font-medium' : 'text-gray-400'}`}>
                  {STATUS_LABELS[step]}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-red-50 border border-red-200 rounded p-4 text-red-600 font-medium text-sm">
          This order has been cancelled.
        </div>
      )}

      {/* Items */}
      <div className="bg-white rounded shadow-sm p-5 space-y-4">
        <h2 className="font-semibold text-gray-700">Items Ordered</h2>
        {order.items.map((item, i) => (
          <div key={i} className="flex gap-3 items-center">
            {item.image && (
              <img src={item.image} alt={item.name} className="w-14 h-14 object-contain border rounded" />
            )}
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800">{item.name}</p>
              <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
            </div>
            <p className="font-semibold text-gray-800">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
          </div>
        ))}
      </div>

      {/* Shipping Address */}
      <div className="bg-white rounded shadow-sm p-5">
        <h2 className="font-semibold text-gray-700 mb-2">Delivery Address</h2>
        <p className="text-sm text-gray-600">{order.shippingAddress.fullName}</p>
        <p className="text-sm text-gray-600">{order.shippingAddress.phone}</p>
        <p className="text-sm text-gray-600">
          {order.shippingAddress.addressLine1}
          {order.shippingAddress.addressLine2 && `, ${order.shippingAddress.addressLine2}`}
        </p>
        <p className="text-sm text-gray-600">
          {order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.pincode}
        </p>
      </div>

      {/* Price Breakdown */}
      <div className="bg-white rounded shadow-sm p-5 space-y-2">
        <h2 className="font-semibold text-gray-700 mb-2">Price Details</h2>
        <div className="flex justify-between text-sm text-gray-600">
          <span>Items Price</span><span>₹{order.itemsPrice.toLocaleString('en-IN')}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-600">
          <span>Shipping</span>
          <span className={order.shippingPrice === 0 ? 'text-green-600' : ''}>
            {order.shippingPrice === 0 ? 'FREE' : `₹${order.shippingPrice}`}
          </span>
        </div>
        <div className="flex justify-between font-bold text-gray-900 border-t pt-2">
          <span>Total</span><span>₹{order.totalPrice.toLocaleString('en-IN')}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-600">
          <span>Payment</span>
          <span className={order.isPaid ? 'text-green-600' : 'text-orange-500'}>
            {order.isPaid ? 'Paid' : order.paymentMethod === 'cod' ? 'Pay on Delivery' : 'Pending'}
          </span>
        </div>
      </div>
    </div>
  );
}

export default OrderDetailPage;

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useUser } from '@clerk/clerk-react';
import toast from 'react-hot-toast';
import api from '../utils/axios';
import { clearCartState } from '../store/slices/cartSlice';
import Loader from '../components/common/Loader';

function CheckoutPage() {
  const { isSignedIn, user: clerkUser } = useUser();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [address, setAddress] = useState({
    fullName: '', phone: '', addressLine1: '', addressLine2: '',
    city: '', state: '', pincode: '',
  });

  useEffect(() => {
    if (!isSignedIn) { navigate('/login'); return; }
    api.get('/cart')
      .then(({ data }) => { if (data.length === 0) navigate('/cart'); setCartItems(data); })
      .catch(() => toast.error('Failed to load cart'))
      .finally(() => setLoading(false));
  }, [isSignedIn]);

  const handleChange = (e) => setAddress({ ...address, [e.target.name]: e.target.value });

  const subtotal = cartItems.reduce((acc, item) => {
    const price = item.product?.discountPercent
      ? Math.round(item.product.price * (1 - item.product.discountPercent / 100))
      : item.product?.price || 0;
    return acc + price * item.quantity;
  }, 0);
  const shipping = subtotal >= 499 ? 0 : 40;
  const total = subtotal + shipping;

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePlaceOrder = async () => {
    const { fullName, phone, addressLine1, city, state, pincode } = address;
    if (!fullName || !phone || !addressLine1 || !city || !state || !pincode) {
      return toast.error('Please fill in all address fields');
    }

    const items = cartItems.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      image: item.product.images?.[0] || '',
      price: item.product.discountPercent
        ? Math.round(item.product.price * (1 - item.product.discountPercent / 100))
        : item.product.price,
      quantity: item.quantity,
    }));

    setPlacing(true);

    try {
      if (paymentMethod === 'cod') {
        const { data: order } = await api.post('/orders', {
          items, shippingAddress: address, paymentMethod: 'cod',
          itemsPrice: subtotal, shippingPrice: shipping, totalPrice: total,
        });
        dispatch(clearCartState());
        toast.success('Order placed successfully!');
        navigate(`/orders/${order._id}`);
      } else {
        const loaded = await loadRazorpay();
        if (!loaded) return toast.error('Failed to load payment gateway');

        const { data: rzpOrder } = await api.post('/payment/create-order', { amount: total });

        const options = {
          key: rzpOrder.keyId,
          amount: rzpOrder.amount,
          currency: 'INR',
          name: 'ShopEase',
          description: 'Order Payment',
          order_id: rzpOrder.razorpayOrderId,
          handler: async (response) => {
            const { data: order } = await api.post('/orders', {
              items, shippingAddress: address, paymentMethod: 'razorpay',
              itemsPrice: subtotal, shippingPrice: shipping, totalPrice: total,
            });
            await api.post('/payment/verify', {
              ...response,
              orderId: order._id,
            });
            dispatch(clearCartState());
            toast.success('Payment successful! Order placed.');
            navigate(`/orders/${order._id}`);
          },
          prefill: { name: clerkUser?.fullName || '', email: clerkUser?.emailAddresses[0]?.emailAddress || '' },
          theme: { color: '#2874f0' },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed');
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 flex flex-col lg:flex-row gap-6">
      {/* Address + Payment */}
      <div className="flex-1 space-y-4">
        <div className="bg-white rounded shadow-sm p-5">
          <h2 className="font-semibold text-gray-800 mb-4 text-lg">Delivery Address</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { name: 'fullName', placeholder: 'Full Name' },
              { name: 'phone', placeholder: 'Phone Number' },
              { name: 'addressLine1', placeholder: 'Address Line 1' },
              { name: 'addressLine2', placeholder: 'Address Line 2 (Optional)' },
              { name: 'city', placeholder: 'City' },
              { name: 'state', placeholder: 'State' },
              { name: 'pincode', placeholder: 'Pincode' },
            ].map(({ name, placeholder }) => (
              <input
                key={name}
                name={name}
                value={address[name]}
                onChange={handleChange}
                placeholder={placeholder}
                className="border rounded px-3 py-2 text-sm outline-none focus:border-[#2874f0] col-span-1"
              />
            ))}
          </div>
        </div>

        <div className="bg-white rounded shadow-sm p-5">
          <h2 className="font-semibold text-gray-800 mb-4 text-lg">Payment Method</h2>
          <div className="space-y-3">
            {[
              { value: 'razorpay', label: '💳 Online Payment (UPI / Card / Net Banking)' },
              { value: 'cod', label: '💵 Cash on Delivery' },
            ].map(({ value, label }) => (
              <label key={value} className="flex items-center gap-3 cursor-pointer border rounded p-3 hover:bg-gray-50">
                <input
                  type="radio"
                  name="payment"
                  value={value}
                  checked={paymentMethod === value}
                  onChange={() => setPaymentMethod(value)}
                />
                <span className="text-sm text-gray-700">{label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Order Summary */}
      <div className="lg:w-80">
        <div className="bg-white rounded shadow-sm p-4 sticky top-20 space-y-3">
          <h2 className="font-semibold text-gray-500 uppercase text-xs tracking-wider border-b pb-2">Order Summary</h2>
          {cartItems.map((item) => (
            <div key={item.product?._id} className="flex justify-between text-sm text-gray-700">
              <span className="line-clamp-1 flex-1">{item.product?.name} × {item.quantity}</span>
              <span className="ml-2 shrink-0">
                ₹{((item.product?.discountPercent
                  ? Math.round(item.product.price * (1 - item.product.discountPercent / 100))
                  : item.product?.price || 0) * item.quantity).toLocaleString('en-IN')}
              </span>
            </div>
          ))}
          <div className="flex justify-between text-sm text-gray-700 border-t pt-2">
            <span>Shipping</span>
            <span className={shipping === 0 ? 'text-green-600' : ''}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
          </div>
          <div className="flex justify-between font-bold text-gray-900 border-t pt-2">
            <span>Total</span>
            <span>₹{total.toLocaleString('en-IN')}</span>
          </div>
          <button
            onClick={handlePlaceOrder}
            disabled={placing}
            className="w-full bg-[#fb641b] text-white py-3 rounded font-semibold hover:bg-orange-600 disabled:opacity-60"
          >
            {placing ? 'Processing...' : `Pay ₹${total.toLocaleString('en-IN')}`}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;

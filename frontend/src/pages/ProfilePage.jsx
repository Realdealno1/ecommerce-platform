import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { logout } from '../store/slices/authSlice';
import { clearCartState } from '../store/slices/cartSlice';
import { FiPackage, FiHeart, FiLogOut, FiUser } from 'react-icons/fi';

function ProfilePage() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  if (!user) { navigate('/login'); return null; }

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearCartState());
    navigate('/');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-4">
      {/* User Info */}
      <div className="bg-white rounded shadow-sm p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-[#2874f0] flex items-center justify-center text-white text-2xl font-bold">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl font-semibold text-gray-800">{user.name}</h1>
          <p className="text-sm text-gray-500">{user.email}</p>
          <span className="inline-block mt-1 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full capitalize">
            {user.role}
          </span>
        </div>
      </div>

      {/* Quick Links */}
      <div className="bg-white rounded shadow-sm divide-y">
        <Link to="/orders" className="flex items-center gap-4 p-4 hover:bg-gray-50 transition">
          <FiPackage className="text-[#2874f0]" size={20} />
          <div>
            <p className="text-sm font-medium text-gray-800">My Orders</p>
            <p className="text-xs text-gray-400">Track or view past orders</p>
          </div>
        </Link>
        <Link to="/wishlist" className="flex items-center gap-4 p-4 hover:bg-gray-50 transition">
          <FiHeart className="text-red-500" size={20} />
          <div>
            <p className="text-sm font-medium text-gray-800">My Wishlist</p>
            <p className="text-xs text-gray-400">Products you saved</p>
          </div>
        </Link>
        {user.role === 'admin' && (
          <Link to="/admin" className="flex items-center gap-4 p-4 hover:bg-gray-50 transition">
            <FiUser className="text-green-600" size={20} />
            <div>
              <p className="text-sm font-medium text-gray-800">Admin Panel</p>
              <p className="text-xs text-gray-400">Manage products and orders</p>
            </div>
          </Link>
        )}
        <button onClick={handleLogout} className="w-full flex items-center gap-4 p-4 hover:bg-gray-50 transition text-left">
          <FiLogOut className="text-gray-400" size={20} />
          <div>
            <p className="text-sm font-medium text-red-500">Logout</p>
            <p className="text-xs text-gray-400">Sign out of your account</p>
          </div>
        </button>
      </div>
    </div>
  );
}

export default ProfilePage;

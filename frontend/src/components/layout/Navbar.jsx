import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FiShoppingCart, FiHeart, FiUser, FiSearch, FiLogOut } from 'react-icons/fi';
import { logout } from '../../store/slices/authSlice';
import { clearCartState } from '../../store/slices/cartSlice';
import { useState } from 'react';

function Navbar() {
  const { user } = useSelector((state) => state.auth);
  const { totalItems } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?keyword=${search.trim()}`);
      setSearch('');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearCartState());
    navigate('/');
  };

  return (
    <header className="bg-[#2874f0] text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        {/* Logo */}
        <Link to="/" className="text-2xl font-bold text-white shrink-0">
          ShopEase
        </Link>

        {/* Search bar */}
        <form onSubmit={handleSearch} className="flex flex-1 max-w-2xl">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for products, brands and more"
            className="w-full px-4 py-2 text-gray-800 rounded-l-sm text-sm outline-none"
          />
          <button
            type="submit"
            className="bg-white px-4 py-2 rounded-r-sm text-[#2874f0] hover:bg-gray-100"
          >
            <FiSearch size={18} />
          </button>
        </form>

        {/* Nav links */}
        <nav className="flex items-center gap-5 ml-auto shrink-0">
          {user ? (
            <>
              <Link to="/profile" className="flex items-center gap-1 text-sm hover:text-yellow-300">
                <FiUser size={18} />
                <span className="hidden sm:block">{user.name.split(' ')[0]}</span>
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="text-sm hover:text-yellow-300 hidden sm:block">
                  Admin
                </Link>
              )}
              <button onClick={handleLogout} className="flex items-center gap-1 text-sm hover:text-yellow-300">
                <FiLogOut size={18} />
                <span className="hidden sm:block">Logout</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="bg-white text-[#2874f0] font-semibold px-5 py-1.5 rounded-sm text-sm hover:bg-gray-100"
            >
              Login
            </Link>
          )}

          <Link to="/wishlist" className="flex items-center gap-1 text-sm hover:text-yellow-300">
            <FiHeart size={20} />
            <span className="hidden sm:block">Wishlist</span>
          </Link>

          <Link to="/cart" className="flex items-center gap-1 text-sm hover:text-yellow-300 relative">
            <FiShoppingCart size={20} />
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-yellow-400 text-gray-900 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {totalItems}
              </span>
            )}
            <span className="hidden sm:block ml-1">Cart</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;

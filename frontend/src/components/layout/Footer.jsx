import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="bg-[#172337] text-gray-400 mt-10">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-2 sm:grid-cols-4 gap-8 text-sm">
        <div>
          <h4 className="text-white font-semibold mb-3 uppercase text-xs tracking-wider">About</h4>
          <ul className="space-y-2">
            <li><Link to="/" className="hover:text-white">About Us</Link></li>
            <li><Link to="/" className="hover:text-white">Careers</Link></li>
            <li><Link to="/" className="hover:text-white">Press</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3 uppercase text-xs tracking-wider">Help</h4>
          <ul className="space-y-2">
            <li><Link to="/" className="hover:text-white">Payments</Link></li>
            <li><Link to="/" className="hover:text-white">Shipping</Link></li>
            <li><Link to="/" className="hover:text-white">Returns</Link></li>
            <li><Link to="/" className="hover:text-white">FAQ</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3 uppercase text-xs tracking-wider">Policy</h4>
          <ul className="space-y-2">
            <li><Link to="/" className="hover:text-white">Return Policy</Link></li>
            <li><Link to="/" className="hover:text-white">Terms of Use</Link></li>
            <li><Link to="/" className="hover:text-white">Privacy Policy</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3 uppercase text-xs tracking-wider">Social</h4>
          <ul className="space-y-2">
            <li><a href="#" className="hover:text-white">Facebook</a></li>
            <li><a href="#" className="hover:text-white">Twitter</a></li>
            <li><a href="#" className="hover:text-white">Instagram</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-700 text-center py-4 text-xs text-gray-500">
        © 2024 ShopEase. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;

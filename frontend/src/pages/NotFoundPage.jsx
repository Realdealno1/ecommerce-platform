import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <div className="text-8xl mb-4">404</div>
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Page Not Found</h1>
      <p className="text-gray-400 mb-8">The page you are looking for doesn't exist or has been moved.</p>
      <Link to="/" className="bg-[#2874f0] text-white px-8 py-3 rounded font-semibold hover:bg-blue-700">
        Go Home
      </Link>
    </div>
  );
}

export default NotFoundPage;

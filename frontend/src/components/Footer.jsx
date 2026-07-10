import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="w-10 h-10 bg-teal-600 rounded flex items-center justify-center text-white font-bold text-xl mb-6">
          D
        </div>
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-4 text-sm">
          <Link to="/terms" className="hover:text-white">Terms of Service</Link>
          <Link to="/privacy" className="hover:text-white">Privacy Policy</Link>
          <Link to="/refund-policy" className="hover:text-white">Refund Policy</Link>
        </div>
        <p className="text-center text-gray-500 text-sm">© 2026 Drevad. All rights reserved.</p>
      </div>
    </footer>
  );
}

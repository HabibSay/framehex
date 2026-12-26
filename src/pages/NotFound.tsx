import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4 px-4 text-center">
    <h1 className="text-4xl font-bold text-gray-900">Page not found</h1>
    <p className="text-lg text-gray-600">This page does not exist.</p>
    <Link to="/" className="text-blue-600 hover:text-blue-800 underline">
      Back to the color bank
    </Link>
  </div>
);

export default NotFound;

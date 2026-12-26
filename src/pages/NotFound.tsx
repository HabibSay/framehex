import { Link } from "react-router";

const NotFound = () => (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col items-center justify-center gap-4 px-4 text-center">
    <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-50">Page not found</h1>
    <p className="text-lg text-gray-600 dark:text-gray-400">This page does not exist.</p>
    <Link to="/" className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 underline">
      Back to the color bank
    </Link>
  </div>
);

export default NotFound;

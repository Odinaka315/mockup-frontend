import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCompass } from "@fortawesome/free-solid-svg-icons";

const NotFound = () => {
  return (
    <div className="flex-grow flex flex-col items-center justify-center min-h-[70vh] bg-gray-50 dark:bg-gray-900 px-4 transition-colors duration-300">
      <div className="text-center">
        <FontAwesomeIcon
          icon={faCompass}
          className="text-6xl md:text-8xl text-blue-500 mb-6 animate-pulse"
        />
        <h1 className="text-6xl font-extrabold text-gray-900 dark:text-white mb-4 tracking-tight">
          404
        </h1>
        <h2 className="text-2xl md:text-3xl font-bold text-gray-700 dark:text-gray-300 mb-4">
          Oops! You look lost.
        </h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-8">
          The page you are looking for might have been removed, had its name
          changed, or is temporarily unavailable.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm transition-colors"
        >
          Take Me Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;

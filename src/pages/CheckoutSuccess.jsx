import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheckCircle,
  faShoppingBag,
} from "@fortawesome/free-solid-svg-icons";

const CheckoutSuccess = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 transition-colors duration-300 px-4">
      <div className="max-w-lg w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-10 text-center border border-gray-200 dark:border-gray-700">
        <FontAwesomeIcon
          icon={faCheckCircle}
          className="text-green-500 text-6xl mb-6"
        />

        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          Payment Successful!
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          Thank you for your order. We are processing it now and will send you a
          confirmation email shortly.
        </p>

        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-8 text-left border border-gray-200 dark:border-gray-600">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Order Reference:
          </p>
          <p className="font-mono font-bold text-gray-900 dark:text-white">
            ORD-{Math.floor(Math.random() * 1000000)}
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
        >
          <FontAwesomeIcon icon={faShoppingBag} />
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default CheckoutSuccess;

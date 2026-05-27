import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTruck,
  faCreditCard,
  faShieldAlt,
  faArrowLeft,
} from "@fortawesome/free-solid-svg-icons";

const Checkout = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [address, setAddress] = useState({
    street: "",
    lga: "",
    city: "",
    state: "",
    country: "Nigeria",
  });

  const handleChange = (e) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Send the address object exactly as FastAPI expects it
      const response = await api.post("/orders/checkout", address);

      // Redirect to the success page, passing the new Order ID in the background
      navigate("/checkout-success", {
        state: { orderId: response.data.id },
      });

      // Note: If you force a reload here, it might interrupt the React Router transition.
      // If your Cart icon badge relies on a hard refresh to go back to 0, it's safer to
      // use window.location.href instead of navigate, OR handle the cart badge via React Context!
    } catch (err) {
      const errorDetail = err.response?.data?.detail;

      // If FastAPI sends an array of validation errors (like a 422), extract the first message safely
      if (Array.isArray(errorDetail)) {
        setError(
          `Validation Error: ${errorDetail[0].loc.join(".")} is ${errorDetail[0].msg}`,
        );
      } else {
        // Otherwise, it's a normal string error (like "Your cart is empty")
        setError(errorDetail || "Failed to place order. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/cart"
          className="text-blue-600 dark:text-blue-400 hover:underline mb-6 inline-flex items-center gap-2 font-medium"
        >
          <FontAwesomeIcon icon={faArrowLeft} /> Back to Cart
        </Link>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700">
          <div className="bg-blue-600 p-6 md:p-8 text-white">
            <h1 className="text-3xl font-extrabold flex items-center gap-3">
              <FontAwesomeIcon icon={faCreditCard} />
              Secure Checkout
            </h1>
            <p className="mt-2 text-blue-100 flex items-center gap-2 text-sm">
              <FontAwesomeIcon icon={faShieldAlt} /> 256-bit encryption. Your
              data is safe.
            </p>
          </div>

          <div className="p-6 md:p-8">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-4 rounded-lg mb-6 border border-red-200 dark:border-red-800 font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 pb-2 mb-6">
                <FontAwesomeIcon
                  icon={faTruck}
                  className="text-gray-400 dark:text-gray-500"
                />
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Shipping Details
                </h2>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Street Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="street"
                  value={address.street}
                  onChange={handleChange}
                  required
                  placeholder="e.g., 123 Main Street, Apt 4B"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={address.city}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Yaba"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    LGA / City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="lga"
                    value={address.lga}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Ikeja"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    State <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="state"
                    value={address.state}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Lagos"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Country <span className="text-red-500">*</span>
                </label>
                <select
                  name="country"
                  value={address.country}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="Nigeria">Nigeria</option>
                  <option value="Ghana">Ghana</option>
                  <option value="Kenya">Kenya</option>
                  <option value="South Africa">South Africa</option>
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                </select>
              </div>

              <div className="pt-8">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg py-4 rounded-xl shadow-md hover:shadow-lg transition-all disabled:opacity-50"
                >
                  {loading ? "Processing Order..." : "Confirm & Place Order"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

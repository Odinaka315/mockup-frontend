import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTrash,
  faPlus,
  faMinus,
  faArrowLeft,
} from "@fortawesome/free-solid-svg-icons";

const Cart = () => {
  const [cartData, setCartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // NEW: State and hook for dummy checkout
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const navigate = useNavigate();

  // ... (keep all your existing fetchCart, handleIncrease, etc. functions here) ...

  // NEW: Dummy Checkout Function
  const handleCheckout = async () => {
    setIsCheckingOut(true);
    setError("");

    try {
      // Hit your brand new FastAPI checkout endpoint!
      await api.post("/orders/checkout");

      // If successful, redirect to the success page
      navigate("/checkout-success");
    } catch (err) {
      setError(
        err.response?.data?.detail || "Checkout failed. Please try again.",
      );
      setIsCheckingOut(false);
    }
  };
  // 1. Fetch the user's cart from the database
  const fetchCart = async () => {
    try {
      const response = await api.get("/cart/");
      setCartData(response.data);
    } catch (err) {
      setError("Failed to load cart. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // 2. Increase Quantity (Uses your POST route)
  const handleIncrease = async (productId) => {
    try {
      await api.post("/cart/", { product_id: productId, quantity: 1 });
      fetchCart(); // Refresh the cart to get the new totals
    } catch (err) {
      console.error("Failed to increase quantity", err);
    }
  };

  // 3. Decrease Quantity (Uses your PATCH route)
  const handleDecrease = async (productId) => {
    try {
      await api.patch("/cart/remove", { product_id: productId, reduce_by: 1 });
      fetchCart();
    } catch (err) {
      console.error("Failed to decrease quantity", err);
    }
  };

  // 4. Remove Item Completely (Uses PATCH route with full quantity)
  const handleRemove = async (productId, currentQuantity) => {
    try {
      await api.patch("/cart/remove", {
        product_id: productId,
        reduce_by: currentQuantity,
      });
      fetchCart();
    } catch (err) {
      console.error("Failed to remove item", err);
    }
  };

  if (loading)
    return (
      <h2 className="text-center mt-12 text-2xl text-gray-700 dark:text-gray-300">
        Loading your cart...
      </h2>
    );

  // Empty Cart State
  if (!cartData || cartData.items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-8 transition-colors duration-300">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          Your cart is empty
        </h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8">
          Looks like you haven't added anything to your cart yet.
        </p>
        <Link
          to="/"
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center gap-2"
        >
          <FontAwesomeIcon icon={faArrowLeft} /> Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8 transition-colors duration-300">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          Shopping Cart
        </h1>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Column: Cart Items List */}
          <div className="grow space-y-4">
            {cartData.items.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex items-center gap-4"
              >
                {/* Product Image */}
                <img
                  src={
                    item.product?.image_url || "https://via.placeholder.com/80"
                  }
                  alt={item.product?.title || "Product"}
                  className="w-20 h-20 object-cover rounded-md border border-gray-300 dark:border-gray-500"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src =
                      "https://via.placeholder.com/80?text=No+Image";
                  }}
                />

                {/* Product Details */}
                <div className="grow">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {item.product.title}
                  </h3>
                  <p className="text-blue-600 dark:text-blue-400 font-bold">
                    ${item.product.price}
                  </p>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-3 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                  <button
                    onClick={() => handleDecrease(item.product_id)}
                    className="w-8 h-8 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors"
                  >
                    <FontAwesomeIcon icon={faMinus} size="sm" />
                  </button>
                  <span className="w-6 text-center font-semibold text-gray-900 dark:text-white">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => handleIncrease(item.product_id)}
                    className="w-8 h-8 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors"
                  >
                    <FontAwesomeIcon icon={faPlus} size="sm" />
                  </button>
                </div>

                {/* Subtotal & Trash Button */}
                <div className="flex flex-col items-end gap-2 min-w-[80px]">
                  <span className="font-bold text-gray-900 dark:text-white">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </span>
                  <button
                    onClick={() => handleRemove(item.product_id, item.quantity)}
                    className="text-red-500 hover:text-red-700 transition-colors p-2"
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:w-80 shrink-0">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 sticky top-24">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 border-b dark:border-gray-700 pb-2">
                Order Summary
              </h2>

              <div className="space-y-3 text-gray-600 dark:text-gray-300 mb-6">
                <div className="flex justify-between">
                  <span>Items ({cartData.total_quantity}):</span>
                  <span>${cartData.total_price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping:</span>
                  <span className="text-green-500 font-medium">Free</span>
                </div>
                <div className="flex justify-between border-t dark:border-gray-700 pt-3 text-lg font-bold text-gray-900 dark:text-white">
                  <span>Total:</span>
                  <span>${cartData.total_price.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={isCheckingOut}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
              >
                {isCheckingOut ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  "Proceed to Checkout"
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;

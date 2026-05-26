import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faBoxOpen } from "@fortawesome/free-solid-svg-icons";

const OrderDetails = () => {
  const { id } = useParams(); // Grab the order ID from the URL
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        const response = await api.get(`/orders/${id}`);
        setOrder(response.data);
      } catch (err) {
        setError(err.response?.data?.detail || "Failed to load order details.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [id]);

  if (loading)
    return (
      <h2 className="text-center mt-12 text-2xl text-gray-700 dark:text-white">
        Loading order details...
      </h2>
    );

  if (error)
    return (
      <div className="min-h-screen p-8 text-center bg-gray-50 dark:bg-gray-900 transition-colors">
        <div className="bg-red-100 text-red-700 p-4 rounded-lg inline-block mb-4">
          {error}
        </div>
        <br />
        <Link to="/profile" className="text-blue-500 hover:underline">
          <FontAwesomeIcon icon={faArrowLeft} /> Back to Profile
        </Link>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8 transition-colors duration-300">
      <div className="max-w-4xl mx-auto">
        <Link
          to="/profile"
          className="text-gray-500 hover:text-blue-500 mb-6 inline-block transition-colors"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="mr-2" /> Back to
          Profile
        </Link>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 border border-gray-200 dark:border-gray-700">
          {/* Order Header */}
          <div className="flex justify-between items-start border-b dark:border-gray-700 pb-6 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Order #{order.id}
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1">
                Placed on {new Date(order.created_at).toLocaleDateString()} at{" "}
                {new Date(order.created_at).toLocaleTimeString()}
              </p>
            </div>
            <span className="px-4 py-2 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 rounded-full font-bold">
              {order.status}
            </span>
          </div>

          {/* Items List */}
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            <FontAwesomeIcon icon={faBoxOpen} className="mr-2" /> Items in this
            Order
          </h2>

          <div className="space-y-4">
            {order.items && order.items.length > 0 ? (
              order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600"
                >
                  <img
                    src={
                      item.product?.image_url ||
                      "https://via.placeholder.com/80"
                    }
                    alt={item.product?.title || "Product"}
                    className="w-20 h-20 object-cover rounded-md border border-gray-300 dark:border-gray-500"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src =
                        "https://via.placeholder.com/80?text=No+Image";
                    }}
                  />
                  <div className="grow">
                    <h3 className="font-bold text-gray-900 dark:text-white">
                      {item.product?.title || "Unknown Product"}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Qty: {item.inventory_quantity}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900 dark:text-white">
                      $
                      {(
                        item.price_at_purchase * item.inventory_quantity
                      ).toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      ${item.price_at_purchase.toFixed(2)} each
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 dark:text-gray-400">
                No items found for this order.
              </p>
            )}
          </div>

          {/* Order Total Footer */}
          <div className="mt-8 pt-6 border-t dark:border-gray-700 text-right">
            <span className="text-gray-600 dark:text-gray-400 text-lg mr-4">
              Grand Total:
            </span>
            <span className="text-3xl font-bold text-gray-900 dark:text-white">
              ${order.total_price.toFixed(2)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;

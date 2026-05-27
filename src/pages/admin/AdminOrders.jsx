import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faClipboardList,
  faChevronDown,
  faChevronUp,
  faBoxOpen,
  faSearch,
} from "@fortawesome/free-solid-svg-icons";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [expandedOrderId, setExpandedOrderId] = useState(null);

  // NEW: Search and Pagination States
  const [searchTerm, setSearchTerm] = useState("");
  const [searchType, setSearchType] = useState("order_id");
  const [page, setPage] = useState(0);
  const itemsPerPage = 50;

  const fetchOrders = async () => {
    try {
      const response = await api.get("/orders/");
      // Assuming backend sorts by newest first, if not you can add:
      // response.data.sort((a, b) => b.id - a.id)
      setOrders(response.data);
    } catch (err) {
      setError("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // NEW: Reset back to page 0 whenever the user types a new search
  useEffect(() => {
    setPage(0);
  }, [searchTerm, searchType]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const response = await api.put(`/orders/${orderId}/status`, {
        status: newStatus,
      });

      setOrders(
        orders.map((order) =>
          order.id === orderId ? { ...order, ...response.data } : order,
        ),
      );
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to update order status");
    }
  };

  const toggleExpand = (orderId) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
    } else {
      setExpandedOrderId(orderId);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
      case "Processing":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      case "Shipped":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400";
      case "Delivered":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "Cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // NEW: Filtering Logic
  const filteredOrders = orders.filter((order) => {
    if (!searchTerm.trim()) return true; // If search is empty, show all

    const term = searchTerm.trim().toLowerCase();
    if (searchType === "order_id") {
      return order.id.toString() === term;
    } else if (searchType === "user_id") {
      return order.user_id.toString() === term;
    }
    return true;
  });

  // NEW: Pagination Logic (Slicing the filtered array)
  const displayedOrders = filteredOrders.slice(
    page * itemsPerPage,
    (page + 1) * itemsPerPage,
  );

  const hasNextPage = (page + 1) * itemsPerPage < filteredOrders.length;
  const hasPrevPage = page > 0;

  if (loading)
    return (
      <div className="text-center mt-20 dark:text-white">Loading orders...</div>
    );

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <FontAwesomeIcon icon={faClipboardList} className="text-blue-500" />
            Order Management
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Review customer orders, see purchased items, and update fulfillment
            statuses.
          </p>
        </div>

        {/* NEW: Search Bar and Dropdown */}
        <div className="flex bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <select
            value={searchType}
            onChange={(e) => setSearchType(e.target.value)}
            className="bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-4 py-2 border-r border-gray-200 dark:border-gray-600 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="order_id">Order ID</option>
            <option value="user_id">User ID</option>
          </select>
          <div className="flex items-center px-3 bg-white dark:bg-gray-800">
            <FontAwesomeIcon icon={faSearch} className="text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-2 bg-transparent outline-none text-gray-900 dark:text-white w-full sm:w-48"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900/50 text-gray-600 dark:text-gray-300 text-sm uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
                <th className="p-4 font-semibold">Order ID</th>
                <th className="p-4 font-semibold">Customer</th>
                <th className="p-4 font-semibold">Total</th>
                <th className="p-4 font-semibold">Date</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {/* CHANGE: Map over displayedOrders instead of orders */}
              {displayedOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="p-8 text-center text-gray-500 dark:text-gray-400"
                  >
                    {searchTerm
                      ? "No orders match your search."
                      : "No orders found yet."}
                  </td>
                </tr>
              ) : (
                displayedOrders.map((order) => (
                  <React.Fragment key={order.id}>
                    <tr
                      className={`transition-colors ${expandedOrderId === order.id ? "bg-blue-50/50 dark:bg-gray-700/50" : "hover:bg-gray-50 dark:hover:bg-gray-700/30"}`}
                    >
                      <td className="p-4 font-bold text-gray-900 dark:text-white">
                        #{order.id}
                      </td>

                      <td className="p-4">
                        <p className="font-bold text-gray-900 dark:text-white">
                          {order.user.first_name} {order.user.last_name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {order.user.email} (ID: {order.user_id})
                        </p>
                        <p
                          className="text-xs text-gray-400 truncate w-40 mt-1"
                          title={`${order.street}, ${order.lga}, ${order.state}`}
                        >
                          {order.street}, {order.lga}, {order.state}
                        </p>
                      </td>

                      <td className="p-4 font-bold text-green-600 dark:text-green-400">
                        ${order.total_price.toFixed(2)}
                        <p className="text-xs text-gray-500 font-normal">
                          {order.items.length} items
                        </p>
                      </td>

                      <td className="p-4 text-gray-700 dark:text-gray-300 text-sm">
                        {new Date(order.created_at).toLocaleDateString()}
                      </td>

                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusStyle(order.status)}`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center justify-end gap-3">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleStatusChange(order.id, e.target.value)
                            }
                            className="bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2 outline-none"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>

                          <button
                            onClick={() => toggleExpand(order.id)}
                            className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-300 transition-colors"
                            title="View Order Details"
                          >
                            <FontAwesomeIcon
                              icon={
                                expandedOrderId === order.id
                                  ? faChevronUp
                                  : faChevronDown
                              }
                            />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {expandedOrderId === order.id && (
                      <tr className="bg-gray-50/50 dark:bg-gray-800/50">
                        <td colSpan="6" className="p-0">
                          <div className="p-6 border-t border-gray-100 dark:border-gray-700">
                            <h4 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                              <FontAwesomeIcon
                                icon={faBoxOpen}
                                className="text-gray-400"
                              />{" "}
                              Items to Fulfill
                            </h4>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              {order.items.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex gap-4 items-center bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm"
                                >
                                  <img
                                    src={
                                      item.product?.image_url ||
                                      "https://via.placeholder.com/60"
                                    }
                                    alt={item.product?.title}
                                    className="w-16 h-16 object-cover rounded-md border border-gray-100 dark:border-gray-700"
                                  />
                                  <div>
                                    <p className="font-bold text-sm text-gray-900 dark:text-white line-clamp-2">
                                      {item.product?.title ||
                                        "Product no longer exists"}
                                    </p>
                                    <div className="flex gap-3 text-xs mt-1 text-gray-500 dark:text-gray-400">
                                      <span>
                                        Qty:{" "}
                                        <strong className="text-gray-900 dark:text-white">
                                          {item.quantity}
                                        </strong>
                                      </span>
                                      <span>
                                        Price:{" "}
                                        <strong className="text-gray-900 dark:text-white">
                                          ${item.price_at_purchase.toFixed(2)}
                                        </strong>
                                      </span>
                                    </div>
                                    <p className="text-xs font-bold text-blue-600 dark:text-blue-400 mt-1">
                                      Subtotal: $
                                      {(
                                        item.quantity * item.price_at_purchase
                                      ).toFixed(2)}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* NEW: Pagination Controls */}
        <div className="bg-gray-50 dark:bg-gray-900/50 p-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Showing{" "}
            <span className="font-bold">
              {displayedOrders.length > 0 ? page * itemsPerPage + 1 : 0}
            </span>{" "}
            to{" "}
            <span className="font-bold">
              {page * itemsPerPage + displayedOrders.length}
            </span>{" "}
            of <span className="font-bold">{filteredOrders.length}</span> orders
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => p - 1)}
              disabled={!hasPrevPage}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous 50
            </button>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={!hasNextPage}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next 50 Orders
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;

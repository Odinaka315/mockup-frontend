import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faEdit,
  faTrash,
  faBoxOpen,
  faSearch,
} from "@fortawesome/free-solid-svg-icons";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // NEW: Search and Pagination States
  const [searchTerm, setSearchTerm] = useState("");
  const [searchType, setSearchType] = useState("category");
  const [page, setPage] = useState(0);
  const itemsPerPage = 50;

  const fetchProducts = async () => {
    try {
      const response = await api.get("/products?limit=1000"); // Fetch a large limit for the admin table
      setProducts(response.data);
    } catch (err) {
      setError("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // NEW: Reset back to page 0 whenever the user types a new search or changes search type
  useEffect(() => {
    setPage(0);
  }, [searchTerm, searchType]);

  const handleDelete = async (id, title) => {
    if (
      window.confirm(
        `Are you sure you want to delete "${title}"? This cannot be undone.`,
      )
    ) {
      try {
        await api.delete(`/products/${id}`);
        // Remove the deleted product from the local state so the UI updates instantly
        setProducts(products.filter((product) => product.id !== id));
      } catch (err) {
        alert(err.response?.data?.detail || "Failed to delete product");
      }
    }
  };

  // NEW: Filtering Logic
  const filteredProducts = products.filter((product) => {
    if (!searchTerm.trim()) return true;

    const term = searchTerm.trim().toLowerCase();

    if (searchType === "id") {
      return product.id.toString() === term;
    } else if (searchType === "category") {
      return product.category?.toLowerCase().includes(term);
    } else if (searchType === "price") {
      const minPrice = parseFloat(term);
      // If the user hasn't typed a valid number yet, just show all products
      if (isNaN(minPrice)) return true;
      return product.price >= minPrice;
    }

    return true;
  });

  // NEW: Pagination Logic
  const displayedProducts = filteredProducts.slice(
    page * itemsPerPage,
    (page + 1) * itemsPerPage,
  );

  const hasNextPage = (page + 1) * itemsPerPage < filteredProducts.length;
  const hasPrevPage = page > 0;

  if (loading)
    return (
      <div className="text-center mt-20 dark:text-white">
        Loading products...
      </div>
    );

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen">
      {/* Header section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <FontAwesomeIcon icon={faBoxOpen} className="text-blue-500" />
            Inventory Management
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Manage your store's products, pricing, and stock.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
          {/* NEW: Search Bar and Dropdown */}
          <div className="flex bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden w-full sm:w-auto">
            <select
              value={searchType}
              onChange={(e) => setSearchType(e.target.value)}
              className="bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-3 py-2 border-r border-gray-200 dark:border-gray-600 outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="category">Category</option>
              <option value="id">Product ID</option>
              <option value="price">Min. Price</option>
            </select>
            <div className="flex items-center px-3 bg-white dark:bg-gray-800 w-full sm:w-48">
              <FontAwesomeIcon
                icon={faSearch}
                className="text-gray-400 text-sm"
              />
              <input
                type={searchType === "price" ? "number" : "text"}
                placeholder={
                  searchType === "price"
                    ? "Enter min price..."
                    : `Search by ${searchType}...`
                }
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-3 py-2 bg-transparent outline-none text-gray-900 dark:text-white w-full text-sm"
              />
            </div>
          </div>

          <Link
            to="/admin/products/new"
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 w-full sm:w-auto whitespace-nowrap"
          >
            <FontAwesomeIcon icon={faPlus} />
            Add New
          </Link>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Data Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900/50 text-gray-600 dark:text-gray-300 text-sm uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
                <th className="p-4 font-semibold">Product</th>
                <th className="p-4 font-semibold">Category</th>
                <th className="p-4 font-semibold">Price</th>
                <th className="p-4 font-semibold">Stock</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {displayedProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="p-8 text-center text-gray-500 dark:text-gray-400"
                  >
                    {searchTerm
                      ? "No products match your search criteria."
                      : "No products found. Start by adding one!"}
                  </td>
                </tr>
              ) : (
                displayedProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <td className="p-4 flex items-center gap-4">
                      <img
                        src={
                          product.image_url || "https://via.placeholder.com/50"
                        }
                        alt={product.title}
                        className="w-12 h-12 rounded object-cover border border-gray-200 dark:border-gray-600"
                      />
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white line-clamp-1">
                          {product.title}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 max-w-xs line-clamp-1">
                          ID: {product.id} | {product.description}
                        </p>
                      </div>
                    </td>
                    <td className="p-4 text-gray-700 dark:text-gray-300 capitalize">
                      {product.category}
                    </td>
                    <td className="p-4 font-bold text-gray-900 dark:text-white">
                      ${product.price}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-bold ${
                          product.inventory > 10
                            ? "bg-green-100 text-green-800"
                            : product.inventory > 0
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                        }`}
                      >
                        {product.inventory > 0
                          ? `${product.inventory} in stock`
                          : "Out of Stock"}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-3 whitespace-nowrap">
                      <Link
                        to={`/admin/products/edit/${product.id}`}
                        className="text-blue-500 hover:text-blue-700 transition-colors"
                        title="Edit Product"
                      >
                        <FontAwesomeIcon icon={faEdit} size="lg" />
                      </Link>
                      <button
                        onClick={() => handleDelete(product.id, product.title)}
                        className="text-red-500 hover:text-red-700 transition-colors"
                        title="Delete Product"
                      >
                        <FontAwesomeIcon icon={faTrash} size="lg" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* NEW: Pagination Controls */}
        <div className="bg-gray-50 dark:bg-gray-900/50 p-4 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Showing{" "}
            <span className="font-bold">
              {displayedProducts.length > 0 ? page * itemsPerPage + 1 : 0}
            </span>{" "}
            to{" "}
            <span className="font-bold">
              {page * itemsPerPage + displayedProducts.length}
            </span>{" "}
            of <span className="font-bold">{filteredProducts.length}</span>{" "}
            products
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
              Next 50
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProducts;

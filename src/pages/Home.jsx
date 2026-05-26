import { useState, useEffect, useContext } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../services/api";
import { CartContext } from "../context/CartContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFilter, faSortAmountDown } from "@fortawesome/free-solid-svg-icons";
import { faHeart as faHeartSolid } from "@fortawesome/free-solid-svg-icons";
import { WishlistContext } from "../context/WishlistContext";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // NEW: Filter & Sorting State
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get("category") || "";

  const setSelectedCategory = (category) => {
    if (category) {
      searchParams.set("category", category);
    } else {
      searchParams.delete("category");
    }
    setSearchParams(searchParams);
  };
  const [sortOption, setSortOption] = useState("");

  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });
  const { fetchCartCount } = useContext(CartContext);
  const { toggleWishlist, isInWishlist } = useContext(WishlistContext);

  // 1. Fetch the list of categories when the page loads
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/products/categories");
        setCategories(response.data);
      } catch (error) {
        console.error("Failed to load categories", error);
      }
    };
    fetchCategories();
  }, []);

  // 2. Fetch products whenever the category or sort option changes
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        // Build the query string dynamically
        let url = `/products?limit=50`;
        if (selectedCategory)
          url += `&category=${encodeURIComponent(selectedCategory)}`;
        if (sortOption) url += `&sort_by=${sortOption}`;
        if (!selectedCategory && !sortOption) url += `&randomize=true`;

        const response = await api.get(url);
        setProducts(response.data);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [selectedCategory, sortOption]);

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(
      () => setToast({ show: false, message: "", type: "success" }),
      3000,
    );
  };

  const handleAddToCart = async (e, product) => {
    e.preventDefault();
    try {
      await api.post("/cart/", { product_id: product.id, quantity: 1 });
      showToast(`${product.title} added to cart!`);
      fetchCartCount();
    } catch (error) {
      showToast("Please log in to add items to your cart.", "error");
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Toast Notification */}
      {toast.show && (
        <div
          className={`fixed bottom-8 right-8 px-6 py-3 rounded-lg shadow-xl text-white font-medium z-50 ${toast.type === "error" ? "bg-red-500" : "bg-green-500"}`}
        >
          {toast.message}
        </div>
      )}

      {/* Hero Banner (Unchanged) */}
      <div className="bg-blue-600 text-white text-center py-16 mb-8 mx-8 mt-8 rounded-2xl shadow-sm">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
          Welcome to StoreFront
        </h1>
        <p className="text-lg md:text-xl text-blue-100 max-w-2xl mx-auto px-4">
          Discover our latest collection of premium products.
        </p>
      </div>

      {/* Main Content Grid: Sidebar + Product Grid */}
      <div className="px-8 pb-16 flex flex-col md:flex-row gap-8 items-start">
        {/* --- LEFT SIDEBAR --- */}
        {/* --- LEFT SIDEBAR (Hidden on mobile via 'hidden md:block') --- */}
        <aside className="hidden md:block w-full md:w-64 shrink-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm sticky top-24">
          {/* Sorting Box */}
          <div className="mb-8">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2 border-b dark:border-gray-700 pb-2">
              <FontAwesomeIcon
                icon={faSortAmountDown}
                className="text-blue-500"
              />{" "}
              Sort By
            </h3>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg p-2.5 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="">Featured (Random)</option>
              <option value="newest">Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
          {/* Categories Box */}
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2 border-b dark:border-gray-700 pb-2">
              <FontAwesomeIcon icon={faFilter} className="text-blue-500" />{" "}
              Categories
            </h3>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => setSelectedCategory("")}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${selectedCategory === "" ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400 font-bold" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                >
                  All Products
                </button>
              </li>
              {categories.map((category) => (
                <li key={category}>
                  <button
                    onClick={() => setSelectedCategory(category)}
                    className={`w-full text-left px-3 py-2 rounded-lg transition-colors capitalize ${selectedCategory === category ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400 font-bold" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                  >
                    {category}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* --- RIGHT PRODUCT GRID --- */}
        <div className="grow w-full">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <h2 className="text-2xl text-gray-500 dark:text-gray-400 animate-pulse">
                Loading products...
              </h2>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                No products found
              </h2>
              <p className="text-gray-500 dark:text-gray-400">
                Try adjusting your filters or category.
              </p>
              <button
                onClick={() => {
                  setSelectedCategory("");
                  setSortOption("");
                }}
                className="mt-6 text-blue-500 hover:underline"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl flex flex-col shadow-sm hover:shadow-lg transition-all duration-300 relative"
                >
                  {/* 2. Image Link: ADDED 'rounded-t-xl' and 'overflow-hidden' here instead */}
                  <Link
                    to={`/product/${product.id}`}
                    className="block overflow-hidden relative group rounded-t-xl"
                  >
                    <img
                      src={
                        product.image_url || "https://via.placeholder.com/250"
                      }
                      alt={product.title}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </Link>

                  {/* 3. Wishlist Button: Bumped to z-50 to guarantee clickability */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation(); // Forces the click to stop here and not trigger the Link
                      try {
                        toggleWishlist(product);
                      } catch (err) {
                        showToast(err.message, "error");
                      }
                    }}
                    className="absolute top-3 right-3 z-50 group bg-white/90 dark:bg-gray-800/90 p-2.5 rounded-full shadow-sm hover:scale-110 transition-all flex items-center justify-center cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={faHeartSolid}
                      className={`text-lg transition-colors ${isInWishlist(product.id) ? "text-red-500" : "text-gray-300 dark:text-gray-600"}`}
                    />

                    {/* 4. Tooltip: Repositioned to pop out to the LEFT of the heart */}
                    <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-gray-900 dark:bg-gray-700 text-white text-xs rounded px-2 py-1.5 invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200 whitespace-nowrap pointer-events-none shadow-lg">
                      {isInWishlist(product.id)
                        ? "Remove from Wishlist"
                        : "Add to Wishlist"}
                    </span>
                  </button>

                  {/* Product Details */}
                  <div className="p-5 flex flex-col grow">
                    <Link to={`/product/${product.id}`}>
                      <h3 className="font-bold mb-1 text-gray-900 dark:text-white hover:text-blue-500 transition-colors line-clamp-1">
                        {product.title}
                      </h3>
                    </Link>
                    <p className="text-xs text-blue-500 uppercase tracking-wider mb-3 font-semibold">
                      {product.category}
                    </p>

                    <div className="flex justify-between items-center mt-auto pt-4 border-t border-gray-100 dark:border-gray-700">
                      <span className="font-extrabold text-xl text-gray-900 dark:text-white">
                        ${product.price}
                      </span>
                      <button
                        onClick={(e) => handleAddToCart(e, product)}
                        className="bg-gray-900 hover:bg-blue-600 dark:bg-gray-700 dark:hover:bg-blue-500 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm cursor-pointer"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default Home;

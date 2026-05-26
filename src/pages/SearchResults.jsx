import { useState, useEffect, useContext } from "react";
import { useSearchParams, Link } from "react-router-dom";
import api from "../services/api";
import { CartContext } from "../context/CartContext";

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || ""; // Grab the 'q' variable from the URL

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const { fetchCartCount } = useContext(CartContext);

  useEffect(() => {
    const fetchSearchResults = async () => {
      setLoading(true);
      try {
        // Pass the search query to your FastAPI backend
        const response = await api.get(`/products?search=${query}`);
        setProducts(response.data);
      } catch (error) {
        console.error("Error fetching search results:", error);
      } finally {
        setLoading(false);
      }
    };

    if (query) {
      fetchSearchResults();
    }
  }, [query]); // Re-run whenever the query changes!

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(
      () => setToast({ show: false, message: "", type: "success" }),
      3000,
    );
  };

  const handleAddToCart = async (e, product) => {
    try {
      await api.post("/cart/", { product_id: product.id, quantity: 1 });
      showToast(`${product.title} added to cart!`);
      fetchCartCount();
    } catch (error) {
      showToast("Please log in to add items to your cart.", "error");
    }
  };

  return (
    <main className="min-h-screen p-8 bg-gray-50 dark:bg-gray-900 transition-colors duration-300 relative">
      {toast.show && (
        <div
          className={`fixed bottom-8 right-8 px-6 py-3 rounded-lg shadow-xl text-white font-medium z-50 transition-opacity duration-300 ${toast.type === "error" ? "bg-red-500" : "bg-green-500"}`}
        >
          {toast.message}
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Search Results for "{query}"
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">
          Found {products.length}{" "}
          {products.length === 1 ? "product" : "products"}
        </p>
      </div>

      {loading ? (
        <h2 className="text-center mt-12 text-2xl text-gray-700 dark:text-gray-300">
          Searching...
        </h2>
      ) : products.length === 0 ? (
        <div className="text-center mt-20">
          <h2 className="text-2xl text-gray-700 dark:text-gray-300 mb-4">
            No products found matching your search.
          </h2>
          <Link to="/" className="text-blue-500 hover:underline text-lg">
            Return to Storefront
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {products.map((product) => (
            <div
              key={product.id}
              className="product-card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden flex flex-col shadow-sm hover:shadow-lg transition-all duration-300"
            >
              <Link
                to={`/product/${product.id}`}
                className="block overflow-hidden"
              >
                <img
                  src={product.image_url || "https://via.placeholder.com/250"}
                  alt={product.title}
                  className="w-full h-48 object-cover hover:scale-105 transition-transform duration-300"
                />
              </Link>

              <div className="p-6 flex flex-col grow">
                <Link to={`/product/${product.id}`}>
                  <h3 className="text-xl font-semibold mb-1 text-gray-900 dark:text-white hover:text-blue-500 transition-colors">
                    {product.title}
                  </h3>
                </Link>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  {product.category}
                </p>

                <div className="flex justify-between items-center mt-auto">
                  <span className="font-bold text-2xl text-gray-900 dark:text-white">
                    ${product.price}
                  </span>
                  <button
                    onClick={(e) => handleAddToCart(e, product)}
                    className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default SearchResults;

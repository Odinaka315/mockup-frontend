import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faShoppingCart } from "@fortawesome/free-solid-svg-icons";
import ProductReviews from "../components/ProductReviews";

const ProductDetails = () => {
  const { id } = useParams(); // Grabs the ID from the URL (/product/1)
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        // Assumes your backend has a GET /products/{id} endpoint
        const response = await api.get(`/products/${id}`);
        setProduct(response.data);
      } catch (err) {
        setError("Failed to load product details. It might have been removed.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(
      () => setToast({ show: false, message: "", type: "success" }),
      3000,
    );
  };

  const handleAddToCart = async () => {
    try {
      await api.post("/cart/", { product_id: product.id, quantity: 1 });
      showToast(`${product.title} added to cart!`);
    } catch (error) {
      showToast("Please log in to add items to your cart.", "error");
    }
  };

  if (loading)
    return (
      <h2 className="text-center mt-12 text-2xl text-gray-700 dark:text-white">
        Loading product...
      </h2>
    );

  if (error || !product)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 transition-colors">
        <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-4">
          {error}
        </div>
        <Link to="/" className="text-blue-500 hover:underline">
          <FontAwesomeIcon icon={faArrowLeft} /> Back to Store
        </Link>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8 transition-colors duration-300">
      {/* Toast Notification */}
      {toast.show && (
        <div
          className={`fixed bottom-8 right-8 px-6 py-3 rounded-lg shadow-xl text-white font-medium z-50 transition-opacity duration-300 ${toast.type === "error" ? "bg-red-500" : "bg-green-500"}`}
        >
          {toast.message}
        </div>
      )}

      <div className="max-w-6xl mx-auto">
        <Link
          to="/"
          className="text-gray-500 hover:text-blue-500 mb-8 inline-block transition-colors"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="mr-2" /> Back to Store
        </Link>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col md:flex-row">
          {/* Left Column: Image */}
          <div className="md:w-1/2 p-8 flex justify-center items-center bg-gray-100 dark:bg-gray-700/50">
            <img
              src={product.image_url || "https://via.placeholder.com/500"}
              alt={product.title}
              className="max-w-full h-auto object-cover rounded-xl shadow-sm"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "https://via.placeholder.com/500?text=No+Image";
              }}
            />
          </div>

          {/* Right Column: Product Info */}
          <div className="md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
            <div className="mb-2">
              <span className="text-sm font-bold text-blue-500 tracking-wider uppercase">
                {product.category || "General"}
              </span>
            </div>

            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              {product.title}
            </h1>

            <p className="text-3xl font-extrabold text-gray-900 dark:text-white mb-6">
              ${product.price}
            </p>

            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Description
              </h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {product.description ||
                  "No description available for this product."}
              </p>
            </div>

            {/* Inventory Status & Cart Button */}
            <div className="mt-auto pt-6 border-t dark:border-gray-700">
              <p
                className={`text-sm font-bold mb-4 ${product.inventory_quantity > 0 ? "text-green-500" : "text-red-500"}`}
              >
                {product.inventory_quantity > 0
                  ? `${product.inventory_quantity} in stock`
                  : "Out of Stock"}
              </p>

              <button
                onClick={handleAddToCart}
                disabled={product.inventory_quantity <= 0}
                className="cursor-pointer w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-xl transition-colors flex justify-center items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
              >
                <FontAwesomeIcon icon={faShoppingCart} />
                {product.inventory_quantity > 0
                  ? "Add to Cart"
                  : "Out of Stock"}
              </button>
              <ProductReviews productId={product.id} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;

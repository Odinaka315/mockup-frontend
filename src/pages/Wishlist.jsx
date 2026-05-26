import { useContext } from "react";
import { Link } from "react-router-dom";
import { WishlistContext } from "../context/WishlistContext";
import { CartContext } from "../context/CartContext";
import api from "../services/api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart, faTrash } from "@fortawesome/free-solid-svg-icons";

const Wishlist = () => {
  const { wishlist, toggleWishlist } = useContext(WishlistContext);
  const { fetchCartCount } = useContext(CartContext);

  const handleAddToCart = async (product) => {
    try {
      await api.post("/cart/", { product_id: product.id, quantity: 1 });
      fetchCartCount();
      // Optional: Remove from wishlist after adding to cart
      // await toggleWishlist(product);
    } catch (error) {
      console.error("Error adding to cart", error);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-8 border-b dark:border-gray-700 pb-4">
          <FontAwesomeIcon icon={faHeart} className="text-red-500 text-3xl" />
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            My Wishlist
          </h1>
          <span className="ml-auto bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full dark:bg-blue-900 dark:text-blue-300">
            {wishlist.length} Items
          </span>
        </div>

        {wishlist.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Your wishlist is empty
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mb-8">
              Save items you like and they will show up here.
            </p>
            <Link
              to="/"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlist.map(({ product }) => (
              <div
                key={product.id}
                className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden flex flex-col shadow-sm relative"
              >
                {/* Remove from Wishlist Button */}
                <button
                  onClick={() => toggleWishlist(product)}
                  className="absolute top-3 right-3 z-10 bg-white dark:bg-gray-800 p-2 rounded-full shadow-md text-red-500 hover:text-red-600 hover:scale-110 transition-all"
                  title="Remove from Wishlist"
                >
                  <FontAwesomeIcon icon={faTrash} />
                </button>

                <Link to={`/product/${product.id}`}>
                  <img
                    src={product.image_url || "https://via.placeholder.com/250"}
                    alt={product.title}
                    className="w-full h-48 object-cover"
                  />
                </Link>

                <div className="p-5 flex flex-col grow">
                  <Link to={`/product/${product.id}`}>
                    <h3 className="font-bold mb-1 text-gray-900 dark:text-white line-clamp-1">
                      {product.title}
                    </h3>
                  </Link>
                  <span className="font-extrabold text-xl text-gray-900 dark:text-white mb-4">
                    ${product.price}
                  </span>

                  <button
                    onClick={() => handleAddToCart(product)}
                    className="w-full mt-auto bg-gray-900 hover:bg-blue-600 dark:bg-gray-700 dark:hover:bg-blue-500 text-white font-medium py-2 rounded-lg transition-colors"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default Wishlist;

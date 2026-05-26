import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";

const EditPhoto = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(user?.profile_image_url || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Handle file selection and generate a temporary preview
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  // Upload the new image to the backend
  const handleUpload = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      await api.post("/users/me/image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Force a page reload to update the AuthContext and grab the new image globally
      window.location.href = "/profile";
    } catch (err) {
      setError("Failed to upload image. Please try again.");
      setLoading(false);
    }
  };

  // Remove the current image
  const handleRemovePhoto = async () => {
    setLoading(true);
    setError("");

    try {
      // Note: You must ensure your FastAPI backend has a DELETE /users/me/image endpoint!
      await api.delete("/users/me/image");
      window.location.href = "/profile";
    } catch (err) {
      setError(
        "Failed to remove image. Your backend might need a DELETE endpoint.",
      );
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8 transition-colors duration-300 flex justify-center items-start pt-20">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 border border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Profile Photo
          </h1>
          <Link
            to="/profile"
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            Cancel
          </Link>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4 text-sm text-center">
            {error}
          </div>
        )}

        <div className="flex flex-col items-center space-y-6">
          {/* Large Image Preview */}
          <div className="w-40 h-40 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden border-4 border-gray-300 dark:border-gray-600 shadow-inner">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-4xl font-bold text-gray-400 dark:text-gray-500">
                {user?.firstname?.charAt(0) || "U"}
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="w-full space-y-3">
            <label className="block w-full text-center bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-gray-700 dark:text-blue-400 dark:hover:bg-gray-600 font-semibold py-3 px-4 rounded-lg cursor-pointer transition-colors border border-blue-200 dark:border-gray-600">
              <span>Choose New Photo</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>

            {selectedFile && (
              <button
                onClick={handleUpload}
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:opacity-50"
              >
                {loading ? "Saving..." : "Save Photo"}
              </button>
            )}

            {(user?.profile_image_url || previewUrl) && !selectedFile && (
              <button
                onClick={handleRemovePhoto}
                disabled={loading}
                className="w-full bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-900/20 dark:hover:bg-red-900/40 dark:text-red-400 font-semibold py-3 px-4 rounded-lg transition-colors disabled:opacity-50"
              >
                {loading ? "Removing..." : "Remove Photo"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditPhoto;

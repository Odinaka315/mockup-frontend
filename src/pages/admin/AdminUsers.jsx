import { useState, useEffect } from "react";
import api from "../../services/api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUsers,
  faTrash,
  faUserShield,
  faUser,
  faSearch,
} from "@fortawesome/free-solid-svg-icons";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // NEW: Search and Pagination States
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(0);
  const itemsPerPage = 50;

  const fetchUsers = async () => {
    try {
      const response = await api.get("/users/");
      setUsers(response.data);
    } catch (err) {
      setError("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // NEW: Reset back to page 0 whenever the user types a new search
  useEffect(() => {
    setPage(0);
  }, [searchTerm]);

  const handleToggleRole = async (id, currentStatus, email) => {
    const action = currentStatus ? "demote" : "promote";
    if (window.confirm(`Are you sure you want to ${action} ${email}?`)) {
      try {
        const response = await api.put(`/users/${id}/role`);
        // Update the specific user in the local state
        setUsers(users.map((u) => (u.id === id ? response.data : u)));
      } catch (err) {
        alert(err.response?.data?.detail || "Failed to change user role");
      }
    }
  };

  const handleDelete = async (id, name) => {
    if (
      window.confirm(`Are you sure you want to permanently delete ${name}?`)
    ) {
      try {
        await api.delete(`/users/${id}`);
        // Remove user from local state
        setUsers(users.filter((u) => u.id !== id));
      } catch (err) {
        alert(err.response?.data?.detail || "Failed to delete user");
      }
    }
  };

  // NEW: Filtering Logic (By User ID)
  const filteredUsers = users.filter((user) => {
    if (!searchTerm.trim()) return true;

    // Check if the typed string matches the user ID
    return user.id.toString() === searchTerm.trim();
  });

  // NEW: Pagination Logic (Slicing the filtered array)
  const displayedUsers = filteredUsers.slice(
    page * itemsPerPage,
    (page + 1) * itemsPerPage,
  );

  const hasNextPage = (page + 1) * itemsPerPage < filteredUsers.length;
  const hasPrevPage = page > 0;

  if (loading)
    return (
      <div className="text-center mt-20 dark:text-white">Loading users...</div>
    );

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen">
      {/* Header section */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <FontAwesomeIcon icon={faUsers} className="text-blue-500" />
            User Management
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            View registered customers and manage administrator access.
          </p>
        </div>

        {/* NEW: Search Bar */}
        <div className="flex items-center px-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <FontAwesomeIcon icon={faSearch} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search by User ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-3 py-2 bg-transparent outline-none text-gray-900 dark:text-white w-full sm:w-64"
          />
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
                <th className="p-4 font-semibold">User</th>
                <th className="p-4 font-semibold">Email</th>
                <th className="p-4 font-semibold">Joined Date</th>
                <th className="p-4 font-semibold">Role</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {/* CHANGE: Map over displayedUsers instead of users */}
              {displayedUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="p-8 text-center text-gray-500 dark:text-gray-400"
                  >
                    {searchTerm
                      ? "No user found with that ID."
                      : "No users found."}
                  </td>
                </tr>
              ) : (
                displayedUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    {/* User Avatar & Name */}
                    <td className="p-4 flex items-center gap-4">
                      {user.profile_image_url ? (
                        <img
                          src={user.profile_image_url}
                          alt="Profile"
                          className="w-10 h-10 rounded-full object-cover border border-gray-200"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                          {user.first_name?.charAt(0) || "U"}
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white">
                          {user.first_name} {user.last_name}
                        </p>
                        <p className="text-xs text-gray-500">ID: {user.id}</p>
                      </div>
                    </td>

                    <td className="p-4 text-gray-700 dark:text-gray-300">
                      {user.email}
                    </td>

                    <td className="p-4 text-gray-700 dark:text-gray-300">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>

                    {/* Role Badge */}
                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold flex items-center w-max gap-2 ${user.is_admin ? "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"}`}
                      >
                        <FontAwesomeIcon
                          icon={user.is_admin ? faUserShield : faUser}
                        />
                        {user.is_admin ? "Admin" : "Customer"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="p-4 text-right space-x-3">
                      <button
                        onClick={() =>
                          handleToggleRole(user.id, user.is_admin, user.email)
                        }
                        className={`${user.is_admin ? "text-orange-500 hover:text-orange-700" : "text-green-500 hover:text-green-700"} transition-colors font-medium text-sm`}
                        title={
                          user.is_admin
                            ? "Demote to Customer"
                            : "Promote to Admin"
                        }
                      >
                        {user.is_admin ? "Demote" : "Promote"}
                      </button>
                      <button
                        onClick={() => handleDelete(user.id, user.first_name)}
                        className="text-red-500 hover:text-red-700 transition-colors ml-4"
                        title="Delete User"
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
        <div className="bg-gray-50 dark:bg-gray-900/50 p-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Showing{" "}
            <span className="font-bold">
              {displayedUsers.length > 0 ? page * itemsPerPage + 1 : 0}
            </span>{" "}
            to{" "}
            <span className="font-bold">
              {page * itemsPerPage + displayedUsers.length}
            </span>{" "}
            of <span className="font-bold">{filteredUsers.length}</span> users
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
              Next 50 Users
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;

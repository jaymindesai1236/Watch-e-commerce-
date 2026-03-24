import { useEffect, useState } from "react";
import api from "../../api/api";
import PanelLayout from "../PanelLayout";

const links = [
  { to: "/admin/dashboard", label: "Overview" },
  { to: "/admin/users", label: "Users", end: true },
  { to: "/admin/sellers", label: "Seller Approvals" },
];

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [approvalFilter, setApprovalFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [limit] = useState(4);
  const [totalUsers, setTotalUsers] = useState(0);
  const [filteredUsers, setFilteredUsers] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const loadUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const params = {
        page,
        limit,
      };

      if (roleFilter !== "all") params.role = roleFilter;
      if (approvalFilter !== "all") params.approval = approvalFilter;

      const { data } = await api.get("/admin/users", { params });
      setUsers(Array.isArray(data?.users) ? data.users : []);
      setTotalUsers(Number(data?.totalUsers || 0));
      setFilteredUsers(Number(data?.filteredUsers || 0));
      setTotalPages(Math.max(1, Number(data?.pagination?.totalPages || 1)));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users.");
      setUsers([]);
      setTotalUsers(0);
      setFilteredUsers(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers().catch(console.error);
  }, [page, roleFilter, approvalFilter]);

  useEffect(() => {
    setPage(1);
  }, [roleFilter, approvalFilter]);

  const deleteUser = async (userId) => {
    await api.delete(`/admin/users/${userId}`);
    setMessage("User deleted successfully.");
    loadUsers().catch(console.error);
  };

  return (
    <PanelLayout
      theme="light"
      badge="Admin"
      title="User Management"
      subtitle="Review all customers, sellers, and admins."
      links={links}
    >
      <section className="panel-section">
        <div className="panel-section-head">
          <h1 className="serif">All Users ({totalUsers})</h1>
        </div>
        <div className="panel-user-controls">
          <label>
            Role
            <select
              className="panel-select"
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
            >
              <option value="all">All</option>
              <option value="customer">Customer</option>
              <option value="seller">Seller</option>
            </select>
          </label>
          <label>
            Approval
            <select
              className="panel-select"
              value={approvalFilter}
              onChange={(event) => setApprovalFilter(event.target.value)}
            >
              <option value="all">All</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </label>
          <div className="panel-user-counts">
            <span>Total: {totalUsers}</span>
            <span>Filtered: {filteredUsers}</span>
          </div>
        </div>
        {message && <p className="panel-inline-message">{message}</p>}
        {error && <p className="panel-inline-message panel-inline-error">{error}</p>}
        <div className="panel-table-wrap">
          <table className="panel-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Approval</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {!loading &&
                users.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className="panel-role-label">{user.role}</span>
                    </td>
                    <td>
                      <span className="panel-role-label subtle">
                        {user.roleKey === "seller" && user.approvalStatus !== "approved"
                          ? "pending"
                          : user.approvalStatus}
                      </span>
                    </td>
                    <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        type="button"
                        className="panel-action-btn panel-danger-btn"
                        onClick={() => deleteUser(user._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          {loading && <p className="panel-loading-text">Loading users...</p>}
          {!loading && !users.length && <p className="panel-loading-text">No users found.</p>}
        </div>
        <div className="panel-pagination">
          <button
            type="button"
            className="panel-action-btn"
            disabled={loading || page <= 1}
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
          >
            Prev
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            className="panel-action-btn"
            disabled={loading || page >= totalPages}
            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
          >
            Next
          </button>
        </div>
      </section>
    </PanelLayout>
  );
}

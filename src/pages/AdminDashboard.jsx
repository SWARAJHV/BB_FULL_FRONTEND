import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  adminListUsers,
  adminToggleAdmin,
  adminMetrics,
  adminDeleteUser,
} from "../api/admin";
import { toast } from "react-toastify";

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [metrics, setMetrics] = useState({});

  useEffect(() => {
    adminListUsers().then(setUsers).catch(() => {});
    adminMetrics().then(setMetrics).catch(() => {});
  }, []);

  const toggleAdmin = async (u) => {
    try {
      const updated = await adminToggleAdmin(u.userId, !u.appAdmin);
      setUsers((prev) => prev.map((x) => (x.userId === u.userId ? updated : x)));
      toast.success(updated.appAdmin ? "User is now Admin" : "Admin removed");
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to update admin role");
    }
  };

  const deleteUser = async (u) => {
    if (!window.confirm(`Delete user "${u.name}" and all their data?`)) return;
    try {
      await adminDeleteUser(u.userId);
      setUsers((prev) => prev.filter((x) => x.userId !== u.userId));
      toast.success("User deleted");
    } catch (e) {
      toast.error(e?.response?.data?.message || "Failed to delete user");
    }
  };

  return (
    <div className="page">
      <h2>Admin</h2>

      {/* KPI cards for metrics */}
      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-value">{metrics.scheduledCount ?? "-"}</div>
          <div className="kpi-label">Scheduled Payments</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-value">{metrics.historyCount ?? "-"}</div>
          <div className="kpi-label">Payment History</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-value">{metrics.successTotal ?? "-"}</div>
          <div className="kpi-label">Successful Payments</div>
        </div>
      </div>

      {/* Users table — unchanged */}
      <div className="card1" style={{ marginTop: 16 }}>
        <h3>Users</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Admin</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.userId}>
                <td>
                  <Link to={`/timedpayment/admin/users/${u.userId}`}>{u.name}</Link>
                </td>
                <td>{u.email}</td>
                <td>{u.appAdmin ? "Yes" : "No"}</td>
                <td>
  <div style={{ display: "flex", gap: 8 }}>
    <button className="btn" onClick={() => toggleAdmin(u)}>
      {u.appAdmin ? "Remove Admin" : "Make Admin"}
    </button>
    {!u.appAdmin && ( // 🚫 don't show delete for admins
      <button className="btn danger" onClick={() => deleteUser(u)}>
        Delete
      </button>
    )}
  </div>
</td>

              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={4}>No users</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

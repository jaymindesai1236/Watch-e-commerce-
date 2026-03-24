import { useEffect, useState } from "react";
import api from "../../api/api";
import PanelLayout from "../PanelLayout";
import SparkBarChart from "../charts/SparkBarChart";
import SparkLineChart from "../charts/SparkLineChart";

const links = [
  { to: "/admin/dashboard", label: "Overview", end: true },
  { to: "/admin/users", label: "Users" },
  { to: "/admin/sellers", label: "Seller Approvals" },
];

const getMonthKey = ({ year, month }) =>
  `${year}-${String(month).padStart(2, "0")}`;

const addMonths = (base, delta) => {
  const date = new Date(base.getFullYear(), base.getMonth() + delta, 1);
  return new Date(date.getFullYear(), date.getMonth(), 1);
};

const formatShortMonth = (year, month) => {
  const date = new Date(year, month - 1, 1);
  return date.toLocaleString(undefined, { month: "short" });
};

const buildContinuousSeries = (raw = [], valueSelector, monthsBack = 6) => {
  const normalized = Array.isArray(raw) ? raw : [];
  const map = new Map(
    normalized.map((entry) => [
      getMonthKey(entry._id || {}),
      Number(valueSelector(entry) || 0),
    ])
  );

  const lastDate = normalized.length
    ? new Date(
        normalized[normalized.length - 1]._id.year,
        (normalized[normalized.length - 1]._id.month || 1) - 1,
        1
      )
    : new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const startDate = addMonths(lastDate, -(monthsBack - 1));

  const points = [];
  for (let i = 0; i < monthsBack; i += 1) {
    const date = addMonths(startDate, i);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const key = getMonthKey({ year, month });
    points.push({
      key,
      label: `${formatShortMonth(year, month)} ${String(year).slice(-2)}`,
      shortLabel: formatShortMonth(year, month),
      value: map.get(key) ?? 0,
    });
  }

  return points;
};

const formatCurrency = (value) => `Rs ${Number(value || 0).toLocaleString()}`;

const formatChange = (current, previous) => {
  const cur = Number(current || 0);
  const prev = Number(previous || 0);

  if (prev <= 0) {
    if (cur <= 0) return { label: "0%", isUp: null };
    return { label: "+∞", isUp: true };
  }

  const pct = ((cur - prev) / prev) * 100;
  const rounded = Math.round(pct * 10) / 10;
  return { label: `${rounded > 0 ? "+" : ""}${rounded}%`, isUp: rounded > 0 };
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      setError("");
      try {
        const [statsRes, reportRes] = await Promise.all([
          api.get("/admin/stats"),
          api.get("/admin/reports/revenue"),
        ]);
        setStats(statsRes.data);
        setReport(reportRes.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load admin dashboard.");
      }
    };

    loadDashboard().catch(console.error);
  }, []);

  const revenueSeries = buildContinuousSeries(
    report?.monthlyRevenue,
    (entry) => entry.totalRevenue,
    6
  );
  const ordersSeries = buildContinuousSeries(
    report?.monthlyOrders,
    (entry) => entry.totalOrders,
    6
  );

  const lastRevenue = revenueSeries[revenueSeries.length - 1]?.value ?? 0;
  const prevRevenue = revenueSeries[revenueSeries.length - 2]?.value ?? 0;
  const revenueChange = formatChange(lastRevenue, prevRevenue);

  const lastOrders = ordersSeries[ordersSeries.length - 1]?.value ?? 0;
  const prevOrders = ordersSeries[ordersSeries.length - 2]?.value ?? 0;
  const ordersChange = formatChange(lastOrders, prevOrders);

  return (
    <PanelLayout
      theme="light"
      badge="Admin"
      title="Admin Control"
      subtitle="Manage users, sellers, categories, and platform revenue."
      links={links}
    >
      <section className="panel-header-card">
        <div>
          <p className="panel-eyebrow">Platform overview</p>
          <h1 className="serif">Admin Dashboard</h1>
          <p className="panel-subtext">
            Monitor orders, approve sellers, and keep the marketplace healthy.
          </p>
          {error && (
            <p className="panel-inline-message panel-inline-error" style={{ marginTop: 16 }}>
              {error}
            </p>
          )}
        </div>
      </section>

      <section className="panel-stat-grid panel-stat-grid-admin">
        <article className="panel-stat-card">
          <span>Total Users</span>
          <strong>{stats?.totalUsers ?? "..."}</strong>
        </article>
        <article className="panel-stat-card">
          <span>Verified Sellers</span>
          <strong>{stats?.totalSellers ?? "..."}</strong>
        </article>
        <article className="panel-stat-card">
          <span>Pending Sellers</span>
          <strong>{stats?.pendingSellers ?? "..."}</strong>
        </article>
        <article className="panel-stat-card">
          <span>Products</span>
          <strong>{stats?.totalProducts ?? "..."}</strong>
        </article>
        <article className="panel-stat-card">
          <span>Orders</span>
          <strong>{stats?.totalOrders ?? "..."}</strong>
        </article>
        <article className="panel-stat-card">
          <span>Total Revenue</span>
          <strong className="panel-stat-value panel-stat-value-revenue">
            Rs {(stats?.totalRevenue ?? 0).toLocaleString()}
          </strong>
        </article>
      </section>

      <section className="panel-section">
        <div className="panel-section-head">
          <h2 className="serif">Revenue Snapshot</h2>
        </div>
        <div className="panel-snapshot-grid" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
          <article className="panel-snapshot-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
              <div>
                <span className="panel-caption">Revenue (last 6 months)</span>
                <strong style={{ display: "block", marginTop: 6 }}>{formatCurrency(lastRevenue)}</strong>
                <p style={{ margin: "6px 0 0" }}>
                  MoM:{" "}
                  <span style={{ fontWeight: 700 }}>
                    {revenueChange.label}
                  </span>
                </p>
              </div>
            </div>
            <div style={{ marginTop: 14 }}>
              <SparkBarChart
                data={revenueSeries}
                valueFormatter={(value) => formatCurrency(value)}
              />
            </div>
          </article>

          <article className="panel-snapshot-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
              <div>
                <span className="panel-caption">Orders (last 6 months)</span>
                <strong style={{ display: "block", marginTop: 6 }}>{Number(lastOrders).toLocaleString()}</strong>
                <p style={{ margin: "6px 0 0" }}>
                  MoM:{" "}
                  <span style={{ fontWeight: 700 }}>
                    {ordersChange.label}
                  </span>
                </p>
              </div>
            </div>
            <div style={{ marginTop: 14 }}>
              <SparkLineChart
                data={ordersSeries}
                valueFormatter={(value) => `${Number(value).toLocaleString()} orders`}
              />
            </div>
          </article>
        </div>
      </section>
    </PanelLayout>
  );
}

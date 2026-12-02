import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer,
} from "recharts";
import { useDashboard } from "../context/DashboardContext";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-xs shadow-xl">
      <p className="text-slate-300 font-semibold mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: <span className="font-bold">${Number(p.value).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
        </p>
      ))}
    </div>
  );
};

function ChartCard({ title, subtitle, children, className = "" }) {
  return (
    <div className={`bg-slate-900 border border-slate-800 rounded-xl p-5 ${className}`}>
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-200">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

function StatPill({ label, value, color }) {
  const cls = {
    green: "bg-green-500/10 text-green-400 border-green-500/30",
    red:   "bg-red-500/10   text-red-400   border-red-500/30",
    blue:  "bg-blue-500/10  text-blue-400  border-blue-500/30",
    amber: "bg-amber-500/10 text-amber-400 border-amber-500/30",
  }[color] || "bg-slate-800 text-slate-300";
  return (
    <div className={`border rounded-lg px-4 py-3 flex flex-col gap-1 ${cls}`}>
      <span className="text-xs opacity-70">{label}</span>
      <span className="text-lg font-bold">{value}</span>
    </div>
  );
}

export default function RevenueTab() {
  const { loading, revenue, overview } = useDashboard();

  if (loading) return <Loader />;

  const byHotel   = revenue?.by_hotel ?? [];
  const bySegment = revenue?.by_segment ?? [];

  const fmtM    = (n) => `$${(n / 1_000_000).toFixed(2)}M`;
  const fmtK    = (n) => `$${(n / 1_000).toFixed(0)}K`;
  const lossRate = ((overview.revenue_at_risk / overview.total_revenue) * 100).toFixed(1);

  // Enrich byHotel with revenue_retained if missing
  const enriched = byHotel.map((h) => ({
    ...h,
    revenue_retained: h.revenue_retained ?? h.total_revenue - h.revenue_lost,
  }));

  return (
    <div className="space-y-6">
      {/* Summary pills */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatPill label="Total Revenue"     value={fmtM(overview.total_revenue)}    color="blue"  />
        <StatPill label="Revenue at Risk"   value={fmtM(overview.revenue_at_risk)}  color="red"   />
        <StatPill label="Revenue Loss Rate" value={`${lossRate}%`}                  color="amber" />
        <StatPill label="Avg Booking Value" value={fmtK(overview.total_revenue / overview.total_bookings)} color="green" />
      </div>

      {/* Stacked bar */}
      <ChartCard title="Revenue Retained vs Lost by Hotel" subtitle="Stacked view of actual vs cancelled revenue">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={enriched} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="hotel_name" tick={{ fontSize: 10, fill: "#94a3b8" }} />
            <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} tick={{ fontSize: 10, fill: "#64748b" }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="revenue_retained" name="Revenue Retained ($)" fill="#22c55e" stackId="a" />
            <Bar dataKey="revenue_lost"     name="Revenue Lost ($)"     fill="#ef4444" stackId="a" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Hotel table */}
      <ChartCard title="Hotel Revenue Breakdown">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800">
                {["Hotel", "Total Revenue", "Revenue Lost", "Loss Rate", "Cancellation %", "Bookings"].map((h) => (
                  <th key={h} className="text-left py-2 px-3 text-xs text-slate-400 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...enriched].sort((a, b) => b.revenue_lost - a.revenue_lost).map((row) => (
                <tr key={row.hotel_name} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                  <td className="py-2 px-3 text-slate-200 font-medium">{row.hotel_name}</td>
                  <td className="py-2 px-3 text-green-400">${row.total_revenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                  <td className="py-2 px-3 text-red-400">${row.revenue_lost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                  <td className="py-2 px-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      (row.revenue_lost / row.total_revenue * 100) > 30
                        ? "bg-red-500/20 text-red-400"
                        : "bg-amber-500/20 text-amber-400"
                    }`}>
                      {(row.revenue_lost / row.total_revenue * 100).toFixed(1)}%
                    </span>
                  </td>
                  <td className="py-2 px-3 text-slate-300">{row.cancellation_rate}%</td>
                  <td className="py-2 px-3 text-slate-400">{(row.bookings ?? row.total ?? 0).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>

      {/* Segment chart */}
      <ChartCard title="Revenue Lost by Market Segment">
        <ResponsiveContainer width="100%" height={240}>
          <BarChart
            data={[...bySegment].sort((a, b) => b.revenue_lost - a.revenue_lost)}
            margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="market_segment" tick={{ fontSize: 10, fill: "#94a3b8" }} />
            <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} tick={{ fontSize: 10, fill: "#64748b" }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="total_revenue" name="Total Revenue ($)" fill="#3b82f6" radius={[4,4,0,0]} />
            <Bar dataKey="revenue_lost"  name="Revenue Lost ($)"  fill="#ef4444" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}

function Loader() {
  return (
    <div className="flex flex-col items-center justify-center h-72 gap-3">
      <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-slate-400 text-sm">Loading revenue data…</p>
    </div>
  );
}

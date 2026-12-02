import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, Cell,
} from "recharts";
import { useDashboard } from "../context/DashboardContext";

const PALETTE = ["#3b82f6", "#a855f7", "#22c55e", "#f59e0b", "#ef4444", "#ec4899", "#06b6d4"];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-xs shadow-xl">
      <p className="text-slate-300 font-semibold mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: <span className="font-bold">{typeof p.value === "number" ? p.value.toLocaleString() : p.value}</span>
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

export default function Analytics() {
  const {
    loading,
    bySegment, byLeadTime, byDeposit, byCustomerType,
    byLoyalty, byRefundPolicy, byHotelType,
    probDist, features,
  } = useDashboard();

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      {/* Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ChartCard title="Cancellation Rate by Market Segment" subtitle="Sorted by cancellation rate">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={bySegment} layout="vertical" margin={{ left: 120, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: "#64748b" }} unit="%" />
              <YAxis dataKey="market_segment" type="category" tick={{ fontSize: 11, fill: "#94a3b8" }} width={115} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="cancellation_rate" name="Cancel Rate %" radius={[0, 4, 4, 0]}>
                {bySegment.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Cancellation Rate by Lead Time" subtitle="Effect of booking-to-arrival window">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={byLeadTime} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="lead_time_bucket" tick={{ fontSize: 11, fill: "#94a3b8" }} />
              <YAxis yAxisId="left"  tick={{ fontSize: 10, fill: "#64748b" }} unit="%" />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: "#64748b" }} unit="%" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar yAxisId="left"  dataKey="cancellation_rate" name="Actual Cancel Rate %" fill="#ef4444" radius={[4,4,0,0]} />
              <Bar yAxisId="right" dataKey="avg_probability"   name="Avg Model Prob %"     fill="#a855f7" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <ChartCard title="Cancellation by Deposit Type">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byDeposit} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="deposit_type" tick={{ fontSize: 10, fill: "#94a3b8" }} />
              <YAxis tick={{ fontSize: 10, fill: "#64748b" }} unit="%" />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="cancellation_rate" name="Cancel Rate %" radius={[4, 4, 0, 0]}>
                {byDeposit.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Cancellation by Customer Type">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byCustomerType} layout="vertical" margin={{ left: 100, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: "#64748b" }} unit="%" />
              <YAxis dataKey="customer_type" type="category" tick={{ fontSize: 10, fill: "#94a3b8" }} width={95} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="cancellation_rate" name="Cancel Rate %" radius={[0, 4, 4, 0]}>
                {byCustomerType.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Cancellation by Refund Policy">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byRefundPolicy} layout="vertical" margin={{ left: 110, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: "#64748b" }} unit="%" />
              <YAxis dataKey="refund_policy" type="category" tick={{ fontSize: 10, fill: "#94a3b8" }} width={105} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="cancellation_rate" name="Cancel Rate %" radius={[0, 4, 4, 0]}>
                {byRefundPolicy.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 3 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ChartCard title="Cancellation by Loyalty Tier" subtitle="Higher loyalty → lower cancellation?">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byLoyalty} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="loyalty_tier" tick={{ fontSize: 11, fill: "#94a3b8" }} />
              <YAxis yAxisId="left"  tick={{ fontSize: 10, fill: "#64748b" }} unit="%" />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: "#64748b" }} unit="$" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar yAxisId="left"  dataKey="cancellation_rate" name="Cancel Rate %" fill="#ef4444" radius={[4,4,0,0]} />
              <Bar yAxisId="right" dataKey="avg_adr"           name="Avg ADR ($)"   fill="#22c55e" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Cancellation by Hotel Type">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byHotelType} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="hotel_type" tick={{ fontSize: 11, fill: "#94a3b8" }} />
              <YAxis yAxisId="left"  tick={{ fontSize: 10, fill: "#64748b" }} unit="%" />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: "#64748b" }} unit="$" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar yAxisId="left"  dataKey="cancellation_rate" name="Cancel Rate %" fill="#a855f7" radius={[4,4,0,0]} />
              <Bar yAxisId="right" dataKey="avg_adr"           name="Avg ADR ($)"   fill="#06b6d4" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 4 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ChartCard title="Cancellation Probability Distribution" subtitle="How well-calibrated is the model?">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={probDist} margin={{ top: 5, right: 20, left: -10, bottom: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="range" tick={{ fontSize: 9, fill: "#94a3b8" }} angle={-35} textAnchor="end" />
              <YAxis yAxisId="left"  tick={{ fontSize: 10, fill: "#64748b" }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: "#64748b" }} unit="%" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar yAxisId="left"  dataKey="count"       name="# Bookings"     fill="#3b82f6" radius={[4,4,0,0]} />
              <Bar yAxisId="right" dataKey="actual_rate" name="Actual Cancel %" fill="#ef4444" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="ML Feature Importance (Top 15)" subtitle="Random Forest – what drives cancellation predictions">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={features} layout="vertical" margin={{ left: 140, right: 20, top: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: "#64748b" }} unit="%" />
              <YAxis dataKey="feature" type="category" tick={{ fontSize: 9, fill: "#94a3b8" }} width={135} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="importance" name="Importance %" radius={[0, 4, 4, 0]}>
                {features.map((_, i) => (
                  <Cell key={i} fill={`hsl(${220 + i * 10}, 80%, ${65 - i * 2}%)`} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

function Loader() {
  return (
    <div className="flex flex-col items-center justify-center h-72 gap-3">
      <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-slate-400 text-sm">Loading analytics…</p>
    </div>
  );
}

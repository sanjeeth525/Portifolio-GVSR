import React from "react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import {
  BookOpen, XCircle, DollarSign, TrendingDown,
  AlertTriangle, Activity, Clock, CheckCircle,
} from "lucide-react";
import { useDashboard } from "../context/DashboardContext";

const COLORS = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7", "#ec4899"];
const RISK_COLORS = { High: "#ef4444", Medium: "#f59e0b", Low: "#22c55e" };

function KPICard({ icon: Icon, label, value, sub, color = "blue" }) {
  const colorMap = {
    blue:   "from-blue-500/20   to-blue-600/10   border-blue-500/30   text-blue-400",
    red:    "from-red-500/20    to-red-600/10    border-red-500/30    text-red-400",
    amber:  "from-amber-500/20  to-amber-600/10  border-amber-500/30  text-amber-400",
    green:  "from-green-500/20  to-green-600/10  border-green-500/30  text-green-400",
    violet: "from-violet-500/20 to-violet-600/10 border-violet-500/30 text-violet-400",
    cyan:   "from-cyan-500/20   to-cyan-600/10   border-cyan-500/30   text-cyan-400",
  };
  const cls = colorMap[color] || colorMap.blue;
  return (
    <div className={`bg-gradient-to-br ${cls} border rounded-xl p-5 flex flex-col gap-3`}>
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-400 font-medium uppercase tracking-wide">{label}</span>
        <Icon size={18} className={cls.split(" ").at(-1)} />
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
      {sub && <div className="text-xs text-slate-400">{sub}</div>}
    </div>
  );
}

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

function ChartCard({ title, children, className = "" }) {
  return (
    <div className={`bg-slate-900 border border-slate-800 rounded-xl p-5 ${className}`}>
      <h3 className="text-sm font-semibold text-slate-200 mb-4">{title}</h3>
      {children}
    </div>
  );
}

export default function Overview() {
  const { loading, overview, byHotel, byRiskBand, bySeason, monthly } = useDashboard();

  if (loading) return <Loader />;

  const fmt  = (n) => n?.toLocaleString(undefined, { maximumFractionDigits: 0 });
  const fmtM = (n) => `$${(n / 1_000_000).toFixed(2)}M`;

  return (
    <div className="space-y-6">
      {/* KPI Grid Row 1 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard icon={BookOpen}     label="Total Bookings"    value={fmt(overview.total_bookings)}     sub={`${overview.total_canceled.toLocaleString()} canceled`}  color="blue"   />
        <KPICard icon={XCircle}      label="Cancellation Rate" value={`${overview.cancellation_rate}%`} sub="of all bookings"                                            color="red"    />
        <KPICard icon={DollarSign}   label="Revenue at Risk"   value={fmtM(overview.revenue_at_risk)}   sub={`of ${fmtM(overview.total_revenue)} total`}                 color="amber"  />
        <KPICard icon={TrendingDown} label="Avg Daily Rate"    value={`$${overview.avg_adr}`}           sub="per room per night"                                         color="green"  />
      </div>
      {/* KPI Grid Row 2 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard icon={AlertTriangle} label="High Risk Bookings" value={fmt(overview.high_risk_count)}    sub="predicted risk band: High"    color="red"    />
        <KPICard icon={Clock}         label="Avg Lead Time"      value={`${overview.avg_lead_time} days`} sub="booking to check-in"          color="cyan"   />
        <KPICard icon={Activity}      label="Model Accuracy"     value={`${overview.model_accuracy}%`}   sub={`AUC: ${overview.model_auc}`}  color="violet" />
        <KPICard icon={CheckCircle}   label="Total Revenue"      value={fmtM(overview.total_revenue)}    sub="all bookings"                  color="green"  />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <ChartCard title="Monthly Cancellation Rate Trend" className="xl:col-span-2">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthly} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="year_month" tick={{ fontSize: 10, fill: "#64748b" }} interval={2} />
              <YAxis yAxisId="left"  tick={{ fontSize: 10, fill: "#64748b" }} unit="%" domain={[0, 100]} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: "#64748b" }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line yAxisId="left"  type="monotone" dataKey="cancellation_rate" stroke="#ef4444" strokeWidth={2} dot={false} name="Cancel Rate %" />
              <Line yAxisId="right" type="monotone" dataKey="canceled"          stroke="#f59e0b" strokeWidth={2} dot={false} name="# Canceled" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Risk Band Distribution">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={byRiskBand}
                cx="50%" cy="50%"
                innerRadius={55} outerRadius={85}
                dataKey="count"
                nameKey="predicted_risk_band"
                paddingAngle={3}
                label={({ predicted_risk_band, count }) => `${predicted_risk_band}: ${count.toLocaleString()}`}
                labelLine={{ stroke: "#475569" }}
              >
                {byRiskBand.map((e) => (
                  <Cell key={e.predicted_risk_band} fill={RISK_COLORS[e.predicted_risk_band] || "#3b82f6"} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} formatter={(v, n, p) => [v, p.payload.predicted_risk_band]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-2">
            {byRiskBand.map((r) => (
              <div key={r.predicted_risk_band} className="flex items-center gap-1.5 text-xs">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: RISK_COLORS[r.predicted_risk_band] }} />
                <span className="text-slate-400">{r.predicted_risk_band} ({r.actual_rate}%)</span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ChartCard title="Cancellation Rate by Hotel">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={byHotel} layout="vertical" margin={{ top: 0, right: 20, left: 110, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: "#64748b" }} unit="%" />
              <YAxis dataKey="hotel_name" type="category" tick={{ fontSize: 11, fill: "#94a3b8" }} width={105} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="cancellation_rate" name="Cancel Rate %" radius={[0, 4, 4, 0]}>
                {byHotel.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Cancellation Rate by Season">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={bySeason} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="booking_season" tick={{ fontSize: 11, fill: "#94a3b8" }} />
              <YAxis yAxisId="left"  tick={{ fontSize: 10, fill: "#64748b" }} unit="%" />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: "#64748b" }} unit="$" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar yAxisId="left"  dataKey="cancellation_rate" name="Cancel Rate %" fill="#ef4444" radius={[4,4,0,0]} />
              <Bar yAxisId="right" dataKey="avg_adr"           name="Avg ADR ($)"   fill="#3b82f6" radius={[4,4,0,0]} />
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

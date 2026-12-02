import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { Search, ChevronLeft, ChevronRight, AlertTriangle } from "lucide-react";
import { useDashboard } from "../context/DashboardContext";

const API = "/api";
const PAGE_SIZE = 20;

function RiskBadge({ band }) {
  const cls = {
    High:   "bg-red-500/20   text-red-400   border-red-500/30",
    Medium: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    Low:    "bg-green-500/20 text-green-400 border-green-500/30",
  }[band] || "bg-slate-800 text-slate-400";
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border ${cls}`}>
      {band === "High" && <AlertTriangle size={10} />}
      {band}
    </span>
  );
}

function ProbBar({ value }) {
  const color = value >= 70 ? "#ef4444" : value >= 45 ? "#f59e0b" : "#22c55e";
  return (
    <div className="flex items-center gap-2">
      <div className="w-24 bg-slate-800 rounded-full h-1.5 flex-shrink-0">
        <div className="h-1.5 rounded-full" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="text-xs font-mono" style={{ color }}>{value}%</span>
    </div>
  );
}

export default function HighRiskTable() {
  // Context gives us the overview total; table fetches its own paginated data
  const { highRisk: contextHighRisk } = useDashboard();

  const [rows,    setRows]    = useState([]);
  const [total,   setTotal]   = useState(contextHighRisk?.total ?? 0);
  const [page,    setPage]    = useState(0);
  const [search,  setSearch]  = useState("");
  const [query,   setQuery]   = useState("");
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(() => {
    setLoading(true);
    axios
      .get(`${API}/high-risk`, {
        params: { limit: PAGE_SIZE, offset: page * PAGE_SIZE, search: query || undefined },
      })
      .then(({ data }) => {
        setRows(data.data);
        setTotal(data.total);
        setLoading(false);
      });
  }, [page, query]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(0);
    setQuery(search);
  };

  const COLS = [
    { key: "booking_id",               label: "Booking ID",        cls: "font-mono text-slate-400" },
    { key: "hotel_name",               label: "Hotel",             cls: "text-slate-200 font-medium" },
    { key: "hotel_type",               label: "Type",              cls: "text-slate-400" },
    { key: "customer_type",            label: "Customer",          cls: "text-slate-300" },
    { key: "loyalty_tier",             label: "Loyalty",           cls: "text-slate-400" },
    { key: "check_in_date",            label: "Check-in",          cls: "text-slate-300" },
    { key: "lead_time",                label: "Lead (days)",       cls: "text-right text-slate-300" },
    { key: "deposit_type",             label: "Deposit",           cls: "text-slate-400" },
    { key: "adr",                      label: "ADR ($)",           cls: "text-right text-slate-300" },
    { key: "estimated_booking_value",  label: "Booking Value ($)", cls: "text-right text-green-400" },
    { key: "previous_cancellations",   label: "Prior Cancels",     cls: "text-right text-amber-400" },
    { key: "cancellation_probability", label: "Cancel Probability", cls: "" },
    { key: "predicted_risk_band",      label: "Risk Band",         cls: "" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">High Risk Bookings</h2>
          <p className="text-xs text-slate-400 mt-0.5">{total.toLocaleString()} bookings with predicted High risk band</p>
        </div>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search booking, hotel…"
              className="bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg pl-8 pr-4 py-2 w-60 focus:outline-none focus:border-blue-500 placeholder-slate-500"
            />
          </div>
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-lg transition-colors">
            Search
          </button>
        </form>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/50">
                {COLS.map((c) => (
                  <th key={c.key} className="text-left py-3 px-3 text-xs text-slate-400 font-medium whitespace-nowrap">
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={COLS.length} className="text-center py-12">
                    <div className="flex justify-center">
                      <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={COLS.length} className="text-center py-12 text-slate-500">No results found</td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.booking_id} className="border-b border-slate-800/40 hover:bg-slate-800/30 transition-colors">
                    {COLS.map((c) => (
                      <td key={c.key} className={`py-2.5 px-3 whitespace-nowrap ${c.cls}`}>
                        {c.key === "cancellation_probability" ? (
                          <ProbBar value={row[c.key]} />
                        ) : c.key === "predicted_risk_band" ? (
                          <RiskBadge band={row[c.key]} />
                        ) : c.key === "adr" || c.key === "estimated_booking_value" ? (
                          `$${Number(row[c.key]).toFixed(0)}`
                        ) : (
                          row[c.key] ?? "—"
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-800 px-4 py-3 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, total)} of {total.toLocaleString()}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="p-1.5 rounded-lg border border-slate-700 text-slate-400 hover:text-white hover:border-slate-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="text-xs text-slate-400 min-w-[80px] text-center">
              Page {page + 1} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="p-1.5 rounded-lg border border-slate-700 text-slate-400 hover:text-white hover:border-slate-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

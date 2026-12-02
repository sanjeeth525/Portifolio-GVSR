import React from "react";
import { Hotel, BarChart2, AlertTriangle, TrendingUp, Cpu } from "lucide-react";
import { DashboardProvider, useDashboard } from "./context/DashboardContext";
import Overview from "./components/Overview";
import Analytics from "./components/Analytics";
import RevenueTab from "./components/RevenueTab";
import HighRiskTable from "./components/HighRiskTable";
import PredictForm from "./components/PredictForm";
import ChatPanel from "./components/ChatPanel";

const TABS = [
  { id: "overview",  label: "Overview",  Icon: Hotel },
  { id: "analytics", label: "Analytics", Icon: BarChart2 },
  { id: "revenue",   label: "Revenue",   Icon: TrendingUp },
  { id: "highrisk",  label: "High Risk", Icon: AlertTriangle },
  { id: "predict",   label: "Predict",   Icon: Cpu },
];

function DashboardShell() {
  const { activeTab, setActiveTab, loading, error } = useDashboard();

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-screen-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
              <Hotel size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white leading-tight">Hotel Cancellation Intelligence</h1>
              <p className="text-xs text-slate-400">Analytics &amp; Prediction Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {loading && (
              <span className="text-xs text-slate-500 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                Loading data…
              </span>
            )}
            {!loading && !error && (
              <span className="text-xs text-slate-500 hidden sm:block">
                12,000 bookings · New York Metro
              </span>
            )}
          </div>
        </div>

        {/* Tab nav */}
        <div className="max-w-screen-2xl mx-auto px-6">
          <nav className="flex gap-1">
            {TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === id
                    ? "border-blue-500 text-blue-400"
                    : "border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-600"
                }`}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-screen-2xl mx-auto px-6 py-8">
        {error ? (
          <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 text-sm">
            <AlertTriangle size={16} /> Failed to load dashboard data: {error}
          </div>
        ) : (
          <>
            {activeTab === "overview"  && <Overview />}
            {activeTab === "analytics" && <Analytics />}
            {activeTab === "revenue"   && <RevenueTab />}
            {activeTab === "highrisk"  && <HighRiskTable />}
            {activeTab === "predict"   && <PredictForm />}
          </>
        )}
      </main>

      {/* Floating chat */}
      <ChatPanel />
    </div>
  );
}

export default function App() {
  return (
    <DashboardProvider>
      <DashboardShell />
    </DashboardProvider>
  );
}

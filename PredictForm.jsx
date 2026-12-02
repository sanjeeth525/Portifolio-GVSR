import React, { useState } from "react";
import axios from "axios";
import { Cpu, AlertTriangle, CheckCircle, Info } from "lucide-react";

const API = "/api";

const FIELDS = {
  "Booking Details": [
    { key: "lead_time",           label: "Lead Time (days)",    type: "number", default: 90,  min: 0,   max: 730 },
    { key: "nights_stayed",       label: "Nights Stayed",       type: "number", default: 3,   min: 1,   max: 60 },
    { key: "adults",              label: "Adults",              type: "number", default: 2,   min: 1,   max: 10 },
    { key: "children",            label: "Children",            type: "number", default: 0,   min: 0,   max: 10 },
    { key: "adr",                 label: "Avg Daily Rate ($)",  type: "number", default: 200, min: 0    },
    { key: "special_requests_count", label: "Special Requests", type: "number", default: 1,   min: 0,   max: 10 },
    { key: "booking_changes",     label: "Booking Changes",     type: "number", default: 0,   min: 0,   max: 20 },
  ],
  "Hotel & Room": [
    { key: "hotel_type",    label: "Hotel Type",   type: "select", options: ["Luxury","Resort","Budget","Boutique","Business"] },
    { key: "room_type",     label: "Room Type",    type: "select", options: ["Standard","Deluxe","Suite","Family","Economy"] },
    { key: "meal_plan",     label: "Meal Plan",    type: "select", options: ["Room Only","Breakfast","Half Board","Full Board"] },
    { key: "zone_type",     label: "Zone Type",    type: "select", options: ["Tourist","Business","Airport","Residential"] },
  ],
  "Guest Profile": [
    { key: "customer_type",            label: "Customer Type",   type: "select", options: ["Transient","Transient-Party","Corporate","Group","Contract"] },
    { key: "loyalty_tier",             label: "Loyalty Tier",    type: "select", options: ["No Loyalty","Silver","Gold","Platinum"] },
    { key: "age_group",                label: "Age Group",       type: "select", options: ["18-25","26-35","36-50","51+"] },
    { key: "previous_cancellations",   label: "Prior Cancels",   type: "number", default: 0, min: 0, max: 20 },
    { key: "previous_no_shows",        label: "Prior No-Shows",  type: "number", default: 0, min: 0, max: 10 },
    { key: "guest_rating_history",     label: "Rating History",  type: "number", default: 4.0, min: 1.0, max: 5.0, step: 0.1 },
    { key: "repeat_guest_flag",        label: "Repeat Guest",    type: "select", options: ["0","1"], labels: ["No","Yes"] },
  ],
  "Booking Terms": [
    { key: "market_segment",     label: "Market Segment",       type: "select", options: ["Direct","Online Travel Agent","Offline Travel Agent","Corporate","Groups","Aviation"] },
    { key: "distribution_channel", label: "Distribution",       type: "select", options: ["Direct","OTA","Travel Agent","Corporate Portal","GDS"] },
    { key: "deposit_type",       label: "Deposit Type",         type: "select", options: ["No Deposit","Partial Deposit","Full Deposit"] },
    { key: "refund_policy",      label: "Refund Policy",        type: "select", options: ["Flexible","Moderate","Strict","Non-Refundable"] },
    { key: "payment_method",     label: "Payment Method",       type: "select", options: ["Credit Card","Digital Wallet","Pay at Hotel","Bank Transfer"] },
    { key: "promo_code_used",    label: "Promo Code Used",      type: "select", options: ["0","1"], labels: ["No","Yes"] },
    { key: "booking_season",     label: "Booking Season",       type: "select", options: ["Peak","Shoulder","Off-Season"] },
  ],
};

const DEFAULTS = {
  lead_time: 90, nights_stayed: 3, adults: 2, children: 0, adr: 200,
  special_requests_count: 1, booking_changes: 0, hotel_type: "Luxury",
  room_type: "Deluxe", meal_plan: "Breakfast", zone_type: "Tourist",
  customer_type: "Transient", loyalty_tier: "No Loyalty", age_group: "26-35",
  previous_cancellations: 0, previous_no_shows: 0, guest_rating_history: 4.0,
  repeat_guest_flag: "0", market_segment: "Online Travel Agent",
  distribution_channel: "OTA", deposit_type: "No Deposit",
  refund_policy: "Flexible", payment_method: "Credit Card",
  promo_code_used: "0", booking_season: "Peak",
};

function ProbGauge({ value }) {
  const color = value >= 65 ? "#ef4444" : value >= 40 ? "#f59e0b" : "#22c55e";
  const radius = 70;
  const circumference = Math.PI * radius;
  const progress = (value / 100) * circumference;
  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="180" height="100" viewBox="0 0 180 100">
        <path
          d={`M 15 90 A ${radius} ${radius} 0 0 1 165 90`}
          fill="none" stroke="#1e293b" strokeWidth="14" strokeLinecap="round"
        />
        <path
          d={`M 15 90 A ${radius} ${radius} 0 0 1 165 90`}
          fill="none" stroke={color} strokeWidth="14" strokeLinecap="round"
          strokeDasharray={`${progress} ${circumference}`}
          style={{ transition: "stroke-dasharray 0.8s ease" }}
        />
        <text x="90" y="80" textAnchor="middle" fill="white" fontSize="26" fontWeight="bold">{value}%</text>
        <text x="90" y="96" textAnchor="middle" fill="#64748b" fontSize="10">Cancellation Probability</text>
      </svg>
    </div>
  );
}

export default function PredictForm() {
  const [form,    setForm]    = useState(DEFAULTS);
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload = { ...form };
      // Coerce number fields
      ["lead_time","nights_stayed","adults","children","adr","special_requests_count",
       "booking_changes","previous_cancellations","previous_no_shows","guest_rating_history",
       "repeat_guest_flag","promo_code_used"].forEach((k) => {
        if (payload[k] !== undefined) payload[k] = Number(payload[k]);
      });
      const { data } = await axios.post(`${API}/predict`, payload);
      setResult(data);
    } catch (err) {
      setError("Prediction failed. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const riskColor = result
    ? { High: "red", Medium: "amber", Low: "green" }[result.risk_band]
    : "blue";
  const riskClsMap = {
    red:   "bg-red-500/10   border-red-500/40   text-red-400",
    amber: "bg-amber-500/10 border-amber-500/40 text-amber-400",
    green: "bg-green-500/10 border-green-500/40 text-green-400",
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Form */}
      <form onSubmit={handleSubmit} className="xl:col-span-2 space-y-6">
        {Object.entries(FIELDS).map(([section, fields]) => (
          <div key={section} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-300 mb-4 pb-2 border-b border-slate-800">{section}</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {fields.map((f) => (
                <div key={f.key} className="flex flex-col gap-1.5">
                  <label className="text-xs text-slate-400">{f.label}</label>
                  {f.type === "select" ? (
                    <select
                      value={form[f.key]}
                      onChange={(e) => set(f.key, e.target.value)}
                      className="bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                    >
                      {f.options.map((opt, i) => (
                        <option key={opt} value={opt}>{f.labels?.[i] ?? opt}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="number"
                      value={form[f.key]}
                      min={f.min}
                      max={f.max}
                      step={f.step ?? 1}
                      onChange={(e) => set(f.key, e.target.value)}
                      className="bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white font-semibold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          ) : (
            <Cpu size={16} />
          )}
          {loading ? "Analyzing…" : "Predict Cancellation Risk"}
        </button>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-lg p-3 flex gap-2 items-center">
            <AlertTriangle size={14} /> {error}
          </div>
        )}
      </form>

      {/* Result Panel */}
      <div className="space-y-4">
        {result ? (
          <>
            {/* Gauge */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col items-center">
              <ProbGauge value={result.cancellation_probability} />
              <div className={`mt-3 px-4 py-1.5 rounded-full border text-sm font-bold ${riskClsMap[riskColor]}`}>
                {result.risk_band} Risk
              </div>
              <div className={`mt-2 flex items-center gap-1.5 text-sm ${result.predicted_cancellation ? "text-red-400" : "text-green-400"}`}>
                {result.predicted_cancellation
                  ? <><AlertTriangle size={14} /> Likely to Cancel</>
                  : <><CheckCircle size={14} /> Likely to Stay</>
                }
              </div>
            </div>

            {/* Top Factors */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-slate-200 mb-3">Top Predictive Factors</h3>
              <div className="space-y-2.5">
                {result.top_factors.map((f, i) => (
                  <div key={f.feature} className="flex flex-col gap-1">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-300">{f.feature}</span>
                      <span className="text-xs text-slate-500">{f.importance}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-800 rounded-full">
                      <div
                        className="h-1.5 rounded-full"
                        style={{
                          width: `${(f.importance / result.top_factors[0].importance) * 100}%`,
                          background: `hsl(${220 + i * 20}, 80%, 60%)`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendation */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <Info size={14} className="text-blue-400" />
                <h3 className="text-sm font-semibold text-slate-200">Recommendation</h3>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">{result.recommendation}</p>
            </div>
          </>
        ) : (
          <div className="bg-slate-900 border border-slate-800 border-dashed rounded-xl p-10 flex flex-col items-center justify-center gap-3 text-center">
            <Cpu size={32} className="text-slate-600" />
            <p className="text-slate-500 text-sm">Fill in the form and click<br /><span className="text-slate-400 font-medium">Predict Cancellation Risk</span></p>
            <p className="text-xs text-slate-600">Uses a Random Forest model trained on 12,000 bookings</p>
          </div>
        )}
      </div>
    </div>
  );
}

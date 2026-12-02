import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";
import axios from "axios";

const API = "/api";

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------
const DashboardContext = createContext(null);

// ---------------------------------------------------------------------------
// State shape
// ---------------------------------------------------------------------------
const INITIAL = {
  loading: true,
  error: null,
  activeTab: "overview",

  // API data slices
  overview: null,
  byHotel: [],
  byHotelType: [],
  bySegment: [],
  byLeadTime: [],
  byDeposit: [],
  bySeason: [],
  monthly: [],
  byRiskBand: [],
  byCustomerType: [],
  byLoyalty: [],
  byRefundPolicy: [],
  probDist: [],
  features: [],
  revenue: { by_hotel: [], by_segment: [] },
  highRisk: { total: 0, data: [] },
};

function reducer(state, action) {
  switch (action.type) {
    case "LOADED":
      return { ...state, loading: false, ...action.payload };
    case "ERROR":
      return { ...state, loading: false, error: action.payload };
    case "SET_TAB":
      return { ...state, activeTab: action.payload };
    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------
export function DashboardProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, INITIAL);

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/overview`),
      axios.get(`${API}/cancellations/by-hotel`),
      axios.get(`${API}/cancellations/by-hotel-type`),
      axios.get(`${API}/cancellations/by-segment`),
      axios.get(`${API}/cancellations/by-lead-time`),
      axios.get(`${API}/cancellations/by-deposit`),
      axios.get(`${API}/cancellations/by-season`),
      axios.get(`${API}/cancellations/monthly`),
      axios.get(`${API}/cancellations/by-risk-band`),
      axios.get(`${API}/cancellations/by-customer-type`),
      axios.get(`${API}/cancellations/by-loyalty`),
      axios.get(`${API}/cancellations/by-refund-policy`),
      axios.get(`${API}/cancellations/by-hotel-type`),
      axios.get(`${API}/probability-distribution`),
      axios.get(`${API}/feature-importance`),
      axios.get(`${API}/revenue-impact`),
      axios.get(`${API}/high-risk?limit=50`),
    ])
      .then(
        ([ov, bh, bht, bs, lt, dp, se, mo, rb, ct, ly, rf, _ht2, pd, fi, rv, hr]) => {
          dispatch({
            type: "LOADED",
            payload: {
              overview: ov.data,
              byHotel: bh.data,
              byHotelType: bht.data,
              bySegment: bs.data,
              byLeadTime: lt.data,
              byDeposit: dp.data,
              bySeason: se.data,
              monthly: mo.data,
              byRiskBand: rb.data,
              byCustomerType: ct.data,
              byLoyalty: ly.data,
              byRefundPolicy: rf.data,
              probDist: pd.data,
              features: fi.data,
              revenue: rv.data,
              highRisk: hr.data,
            },
          });
        }
      )
      .catch((err) => dispatch({ type: "ERROR", payload: err.message }));
  }, []);

  // ---------------------------------------------------------------------------
  // chatContext: the structured payload sent to /api/chat
  // ---------------------------------------------------------------------------
  const chatContext = useMemo(() => {
    if (!state.overview) return null;
    return {
      kpis: state.overview,
      charts: {
        byHotel:       state.byHotel,
        byHotelType:   state.byHotelType,
        bySegment:     state.bySegment,
        byLeadTime:    state.byLeadTime,
        byDeposit:     state.byDeposit,
        bySeason:      state.bySeason,
        monthly:       state.monthly,
        byRiskBand:    state.byRiskBand,
        byCustomerType: state.byCustomerType,
        byLoyalty:     state.byLoyalty,
        byRefundPolicy: state.byRefundPolicy,
        features:      state.features.slice(0, 10),
      },
      tables: {
        highRisk: {
          total:    state.highRisk.total,
          topItems: state.highRisk.data.slice(0, 10),
        },
      },
      revenue: {
        byHotel:   state.revenue.by_hotel,
        bySegment: state.revenue.by_segment,
      },
      filters: {
        activeTab: state.activeTab,
        dataset:   "Full dataset – 12,000 bookings, New York Metro hotels",
      },
    };
  }, [state]);

  const value = {
    ...state,
    chatContext,
    setActiveTab: (tab) => dispatch({ type: "SET_TAB", payload: tab }),
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

export const useDashboard = () => {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used inside DashboardProvider");
  return ctx;
};

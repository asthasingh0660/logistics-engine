import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  Package, Truck, Play, RefreshCw, Plus, X,
  LogOut, IndianRupee, TrendingUp, Clock, Loader2,
  MapPin, ArrowRight, CheckCircle2, Circle, Hexagon
} from "lucide-react";

const API = "http://localhost:8080";

/* ── Modal shell ─────────────────────────────────────────────── */
function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{title}</span>
          <button className="modal-close" onClick={onClose}><X size={13} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ── Main Dashboard ──────────────────────────────────────────── */
export default function Dashboard({ token, onLogout }) {
  const [orders,   setOrders]   = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [activeTab,       setActiveTab]       = useState("orders");
  const [dispatching,     setDispatching]     = useState(false);
  const [showOrderModal,  setShowOrderModal]  = useState(false);
  const [showVehicleModal,setShowVehicleModal]= useState(false);
  const [payoutModal,     setPayoutModal]     = useState(null);
  const [actualDelivery,  setActualDelivery]  = useState("");
  const [clock, setClock] = useState(new Date());

  const h = { Authorization: `Bearer ${token}` };

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const fetchData = useCallback(async () => {
    try {
      const [o, v] = await Promise.all([
        axios.get(`${API}/api/orders`,   { headers: h }),
        axios.get(`${API}/api/vehicles`, { headers: h }),
      ]);
      setOrders(o.data);
      setVehicles(v.data);
    } catch (err) {
      if (err.response?.status === 403) onLogout();
    }
  }, [token]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const runDispatch = async () => {
    setDispatching(true);
    const tid = toast.loading("Running dispatch engine...");
    try {
      const res = await axios.post(`${API}/api/dispatch/run`, {}, { headers: h });
      toast.success(res.data.message || "Dispatch complete", { id: tid });
      fetchData();
    } catch {
      toast.error("Dispatch failed", { id: tid });
    } finally { setDispatching(false); }
  };

  const handlePayout = async () => {
    if (!payoutModal) return;
    const tid = toast.loading("Calculating payout...");
    try {
      if (actualDelivery) {
        await axios.put(`${API}/api/orders/${payoutModal.id}`,
          { ...payoutModal, vehicle: undefined, actualDelivery }, { headers: h });
      }
      const res = await axios.post(`${API}/api/dispatch/payout/${payoutModal.id}`, {}, { headers: h });
      toast.success(`Payout ₹${res.data.finalPayout?.toFixed(2)} calculated`, { id: tid });
      setPayoutModal(null); setActualDelivery("");
      fetchData();
    } catch {
      toast.error("Payout calculation failed", { id: tid });
    }
  };

  // Stats
  const pending   = orders.filter(o => o.status === "PENDING").length;
  const assigned  = orders.filter(o => o.status === "ASSIGNED").length;
  const delivered = orders.filter(o => o.status === "DELIVERED").length;
  const totalPayout = orders.reduce((s, o) => s + (o.finalPayout || 0), 0);
  const available = vehicles.filter(v => v.status === "AVAILABLE").length;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "var(--surface)",
            color: "var(--text)",
            border: "1px solid var(--border2)",
            fontFamily: "var(--font-sans)",
            fontSize: 13,
          },
          success: { iconTheme: { primary: "var(--green)", secondary: "var(--bg)" } },
          error:   { iconTheme: { primary: "var(--red)",   secondary: "var(--bg)" } },
        }}
      />

      {/* ── Topbar ── */}
      <header style={{
        height: 52, background: "var(--surface)", borderBottom: "1px solid var(--border)",
        display: "flex", alignItems: "center", padding: "0 20px", gap: 12, flexShrink: 0,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div className="logo-hex" />
          <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600, fontSize: 13, letterSpacing: "0.1em" }}>
            FLEETOPS
          </span>
        </div>
        <div style={{ width: 1, height: 18, background: "var(--border2)", margin: "0 2px" }} />
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text3)", letterSpacing: "0.08em" }}>
          OPERATIONS CONSOLE
        </span>

        <div style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{
            fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text3)",
            padding: "4px 10px", background: "var(--bg2)",
            border: "1px solid var(--border)", borderRadius: "var(--radius-sm)",
          }}>
            {clock.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </div>
          <button className="btn btn-ghost" style={{ fontSize: 12, padding: "5px 10px", gap: 5 }} onClick={onLogout}>
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </header>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

        {/* ── Sidebar ── */}
        <aside style={{
          width: 216, background: "var(--surface)", borderRight: "1px solid var(--border)",
          display: "flex", flexDirection: "column", flexShrink: 0, paddingTop: 12,
        }}>
          <div style={{ padding: "0 16px 12px", marginBottom: 4 }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.12em", color: "var(--text3)", textTransform: "uppercase", marginBottom: 8 }}>
              Navigation
            </div>
          </div>

          {[
            { id: "orders",   label: "Orders",   icon: <Package size={14} />,  count: orders.length },
            { id: "vehicles", label: "Vehicles", icon: <Truck size={14} />,    count: vehicles.length },
          ].map(item => (
            <button key={item.id} className={`nav-item ${activeTab === item.id ? "active" : ""}`}
              onClick={() => setActiveTab(item.id)}>
              <span className="nav-item-left">
                {item.icon}
                {item.label}
              </span>
              <span className="nav-count">{item.count}</span>
            </button>
          ))}

          <div style={{ margin: "14px 16px", height: 1, background: "var(--border)" }} />

          <div style={{ padding: "0 12px" }}>
            <button className="btn btn-dispatch" onClick={runDispatch} disabled={dispatching}>
              {dispatching
                ? <><Loader2 size={13} className="spinner" /> Running...</>
                : <><Play size={12} style={{ fill: "#000" }} /> Run Dispatch</>}
            </button>
          </div>

          {/* Stats panel */}
          <div style={{ marginTop: "auto", padding: "16px 16px 20px", borderTop: "1px solid var(--border)" }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.12em", color: "var(--text3)", textTransform: "uppercase", marginBottom: 10 }}>
              Summary
            </div>

            {[
              ["PENDING",   pending,   "var(--text3)"],
              ["ASSIGNED",  assigned,  "var(--blue)"],
              ["DELIVERED", delivered, "var(--green)"],
              ["AVAILABLE", available, "var(--green)"],
            ].map(([label, val, color]) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text3)" }}>{label}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color, fontWeight: 500 }}>{val}</span>
              </div>
            ))}

            <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--border)" }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text3)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>
                Total payout
              </div>
              <div style={{ fontSize: 18, fontWeight: 300, color: "var(--amber)", fontFamily: "var(--font-mono)", letterSpacing: "-0.01em" }}>
                ₹{totalPayout.toFixed(2)}
              </div>
            </div>
          </div>
        </aside>

        {/* ── Main content ── */}
        <main style={{ flex: 1, overflow: "auto", display: "flex", flexDirection: "column" }}>

          {/* Toolbar */}
          <div className="section-header">
            <span className="section-title">
              {activeTab === "orders" ? <><Package size={13} /> Delivery Orders</> : <><Truck size={13} /> Fleet Vehicles</>}
            </span>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-ghost" onClick={fetchData} style={{ fontSize: 12, padding: "5px 10px" }}>
                <RefreshCw size={12} /> Refresh
              </button>
              {activeTab === "orders" && (
                <button className="btn btn-ghost" onClick={() => setShowOrderModal(true)} style={{ fontSize: 12, padding: "5px 12px" }}>
                  <Plus size={13} /> New Order
                </button>
              )}
              {activeTab === "vehicles" && (
                <button className="btn btn-ghost" onClick={() => setShowVehicleModal(true)} style={{ fontSize: 12, padding: "5px 12px" }}>
                  <Plus size={13} /> Add Vehicle
                </button>
              )}
            </div>
          </div>

          {/* ── Orders table ── */}
          {activeTab === "orders" && (
            orders.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon"><Package size={20} color="var(--text3)" /></div>
                <div style={{ fontSize: 14, fontWeight: 500, color: "var(--text2)" }}>No orders yet</div>
                <div style={{ fontSize: 12, color: "var(--text3)" }}>Create your first delivery order to get started</div>
                <button className="btn btn-ghost" style={{ marginTop: 4 }} onClick={() => setShowOrderModal(true)}>
                  <Plus size={13} /> New Order
                </button>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    {["ID", "Tracking", "Customer", "Route", "Weight", "Distance", "Base Fare", "Priority", "Status", "Payout", ""].map(h => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order.id}>
                      <td style={{ fontFamily: "var(--font-mono)", color: "var(--text3)", fontSize: 12 }}>#{order.id}</td>
                      <td style={{ fontFamily: "var(--font-mono)", color: "var(--amber)", fontSize: 11 }}>{order.trackingNumber}</td>
                      <td style={{ color: "var(--text)", fontWeight: 500 }}>{order.customerName}</td>
                      <td style={{ fontSize: 12 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                          <MapPin size={10} color="var(--text3)" style={{ flexShrink: 0 }} />
                          <span>{order.pickupLocation}</span>
                          <ArrowRight size={10} color="var(--text3)" />
                          <span>{order.deliveryLocation}</span>
                        </div>
                      </td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>{order.weight}kg</td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>{order.distanceKm}km</td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>₹{order.baseFare}</td>
                      <td><span className={`badge badge-${order.priority}`}>{order.priority}</span></td>
                      <td><span className={`badge badge-${order.status}`}>{order.status}</span></td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--green)" }}>
                        {order.finalPayout
                          ? `₹${order.finalPayout.toFixed(2)}`
                          : <span style={{ color: "var(--text3)" }}>—</span>}
                      </td>
                      <td>
                        {order.status === "ASSIGNED" && (
                          <button className="btn btn-success row-action" style={{ fontSize: 11, padding: "3px 10px" }}
                            onClick={() => { setPayoutModal(order); setActualDelivery(""); }}>
                            <IndianRupee size={11} /> Payout
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}

          {/* ── Vehicles table ── */}
          {activeTab === "vehicles" && (
            vehicles.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon"><Truck size={20} color="var(--text3)" /></div>
                <div style={{ fontSize: 14, fontWeight: 500, color: "var(--text2)" }}>No vehicles registered</div>
                <div style={{ fontSize: 12, color: "var(--text3)" }}>Add your first vehicle to enable dispatching</div>
                <button className="btn btn-ghost" style={{ marginTop: 4 }} onClick={() => setShowVehicleModal(true)}>
                  <Plus size={13} /> Add Vehicle
                </button>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    {["ID", "Type", "Registration", "Driver", "Max Cap.", "Current Load", "Utilization", "Remaining", "Status"].map(h => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {vehicles.map(v => {
                    const util = v.utilizationRate || 0;
                    const fillColor = util > 80 ? "var(--red)" : util > 50 ? "var(--amber)" : "var(--green)";
                    return (
                      <tr key={v.id}>
                        <td style={{ fontFamily: "var(--font-mono)", color: "var(--text3)", fontSize: 12 }}>#{v.id}</td>
                        <td style={{ fontSize: 13, fontWeight: 500 }}>
                          {v.vehicleType === "TWO_WHEELER" ? "🛵 2W" 
                          : v.vehicleType === "THREE_WHEELER" ? "🛺 3W" 
                          : "🚛 Mini"}
                        </td>
                        <td style={{ fontFamily: "var(--font-mono)", color: "var(--amber)", fontSize: 12 }}>{v.registrationNumber}</td>
                        <td style={{ color: "var(--text)", fontWeight: 500 }}>{v.driverName}</td>
                        <td style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>{v.maxWeightCapacity}kg</td>
                        <td style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>{v.currentLoad}kg</td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div className="util-track">
                              <div className="util-fill" style={{ width: `${util}%`, background: fillColor }} />
                            </div>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: fillColor }}>
                              {util.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                        <td style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>{v.remainingCapacity}kg</td>
                        <td><span className={`badge badge-${v.status}`}>{v.status}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )
          )}
        </main>
      </div>

      {/* ── Modals ── */}
      {showOrderModal && (
        <OrderModal
          headers={h}
          onClose={() => setShowOrderModal(false)}
          onSuccess={() => { fetchData(); toast.success("Order created"); setShowOrderModal(false); }}
        />
      )}
      {showVehicleModal && (
        <VehicleModal
          headers={h}
          onClose={() => setShowVehicleModal(false)}
          onSuccess={() => { fetchData(); toast.success("Vehicle added"); setShowVehicleModal(false); }}
        />
      )}
      {payoutModal && (
        <Modal title={`Calculate Payout — ${payoutModal.trackingNumber}`} onClose={() => setPayoutModal(null)}>
          <div className="payout-info-card">
            {[
              ["Customer",  payoutModal.customerName],
              ["Route",     `${payoutModal.pickupLocation} → ${payoutModal.deliveryLocation}`],
              ["Weight",    `${payoutModal.weight}kg`],
              ["Distance",  `${payoutModal.distanceKm}km`],
              ["Base Fare", `₹${payoutModal.baseFare}`],
              ["Expected",  payoutModal.expectedDelivery?.replace("T", " ")],
            ].map(([k, v]) => (
              <div className="payout-row" key={k}>
                <span className="payout-key">{k}</span>
                <span className="payout-val">{v}</span>
              </div>
            ))}
          </div>
          <div className="form-row">
            <label className="form-label">Actual Delivery Time <span style={{ color: "var(--text3)", textTransform: "none", fontFamily: "var(--font-sans)", letterSpacing: 0 }}>(leave blank if on time)</span></label>
            <DatePicker
              selected={actualDelivery ? new Date(actualDelivery) : null}
              onChange={date => {
                if (date) {
                  const offset = date.getTimezoneOffset();
                  const adjusted = new Date(date.getTime() - offset * 60000);
                  setActualDelivery(adjusted.toISOString().slice(0, 16));
                } else {
                  setActualDelivery("");
                }
              }}
              showTimeSelect
              timeFormat="HH:mm"
              timeIntervals={15}
              dateFormat="dd/MM/yyyy HH:mm"
              placeholderText="Select actual delivery time"
              className="input"
            />
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
            <button className="btn btn-primary" onClick={handlePayout} style={{ flex: 1, justifyContent: "center" }}>
              <CheckCircle2 size={14} /> Calculate & Finalize
            </button>
            <button className="btn btn-ghost" onClick={() => setPayoutModal(null)}>Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ── Order Modal ─────────────────────────────────────────────── */
function OrderModal({ headers, onClose, onSuccess }) {
  const [form, setForm] = useState({
    customerName: "", pickupLocation: "", deliveryLocation: "",
    weight: "", distanceKm: "", baseFare: "", priority: "MEDIUM", expectedDelivery: ""
  });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      await axios.post(`${API}/api/orders`, {
        ...form, weight: +form.weight, distanceKm: +form.distanceKm, baseFare: +form.baseFare
      }, { headers });
      onSuccess();
    } catch { toast.error("Failed to create order"); }
    finally { setLoading(false); }
  };

  return (
    <Modal title="New Delivery Order" onClose={onClose}>
      <form onSubmit={submit}>
        <div className="form-row">
          <label className="form-label">Customer Name</label>
          <input className="input" required value={form.customerName} onChange={e => set("customerName", e.target.value)} placeholder="Full name" />
        </div>
        <div className="form-grid">
          <div className="form-row">
            <label className="form-label">Pickup Location</label>
            <input className="input" required value={form.pickupLocation} onChange={e => set("pickupLocation", e.target.value)} placeholder="Origin" />
          </div>
          <div className="form-row">
            <label className="form-label">Delivery Location</label>
            <input className="input" required value={form.deliveryLocation} onChange={e => set("deliveryLocation", e.target.value)} placeholder="Destination" />
          </div>
        </div>
        <div className="form-grid">
          <div className="form-row">
            <label className="form-label">Weight (kg)</label>
            <input className="input" type="number" required value={form.weight} onChange={e => set("weight", e.target.value)} placeholder="0.0" />
          </div>
          <div className="form-row">
            <label className="form-label">Distance (km)</label>
            <input className="input" type="number" required value={form.distanceKm} onChange={e => set("distanceKm", e.target.value)} placeholder="0.0" />
          </div>
        </div>
        <div className="form-grid">
          <div className="form-row">
            <label className="form-label">Base Fare (₹)</label>
            <input className="input" type="number" required value={form.baseFare} onChange={e => set("baseFare", e.target.value)} placeholder="0.00" />
          </div>
          <div className="form-row">
            <label className="form-label">Priority</label>
            <select className="input" value={form.priority} onChange={e => set("priority", e.target.value)}>
              <option>HIGH</option><option>MEDIUM</option><option>LOW</option>
            </select>
          </div>
        </div>
        <div className="form-row">
          <label className="form-label">Expected Delivery</label>
          <DatePicker
            selected={form.expectedDelivery ? new Date(form.expectedDelivery) : null}
            onChange={date => {
              if (date) {
                const offset = date.getTimezoneOffset();
                const adjusted = new Date(date.getTime() - offset * 60000);
                set("expectedDelivery", adjusted.toISOString().slice(0, 16));
              } else {
                set("expectedDelivery", "");
              }
            }}
            showTimeSelect
            timeFormat="HH:mm"
            timeIntervals={15}
            dateFormat="dd/MM/yyyy HH:mm"
            placeholderText="Select date & time"
            className="input"
            minDate={new Date()}
          />
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ flex: 1, justifyContent: "center" }}>
            {loading ? <><Loader2 size={13} className="spinner" /> Creating...</> : <><Plus size={13} /> Create Order</>}
          </button>
          <button className="btn btn-ghost" type="button" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Modal>
  );
}

/* ── Vehicle Modal ───────────────────────────────────────────── */
function VehicleModal({ headers, onClose, onSuccess }) {
  const [form, setForm] = useState({ registrationNumber: "", driverName: "", maxWeightCapacity: "", vehicleType: "MINI_TRUCK" });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      await axios.post(`${API}/api/vehicles`, { ...form, maxWeightCapacity: +form.maxWeightCapacity }, { headers });
      onSuccess();
    } catch { toast.error("Failed to add vehicle"); }
    finally { setLoading(false); }
  };

  return (
    <Modal title="Add Vehicle" onClose={onClose}>
      <form onSubmit={submit}>
        <div className="form-row">
          <label className="form-label">Registration Number</label>
          <input className="input" required value={form.registrationNumber} onChange={e => set("registrationNumber", e.target.value)} placeholder="MH-01-AB-0000" />
        </div>
        <div className="form-row">
          <label className="form-label">Driver Name</label>
          <input className="input" required value={form.driverName} onChange={e => set("driverName", e.target.value)} placeholder="Full name" />
        </div>
        <div className="form-row">
          <label className="form-label">Max Weight Capacity (kg)</label>
          <input className="input" type="number" required value={form.maxWeightCapacity} onChange={e => set("maxWeightCapacity", e.target.value)} placeholder="0" />
        </div>
        <div className="form-row">
          <label className="form-label">Vehicle Type</label>
          <select className="input" value={form.vehicleType} onChange={e => set("vehicleType", e.target.value)}>
            <option value="TWO_WHEELER">Two Wheeler — Bike (max ~20kg)</option>
            <option value="THREE_WHEELER">Three Wheeler — Auto (max ~150kg)</option>
            <option value="MINI_TRUCK">Mini Truck (max ~500kg)</option>
          </select>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ flex: 1, justifyContent: "center" }}>
            {loading ? <><Loader2 size={13} className="spinner" /> Adding...</> : <><Plus size={13} /> Add Vehicle</>}
          </button>
          <button className="btn btn-ghost" type="button" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Modal>
  );
}
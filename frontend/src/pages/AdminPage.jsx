import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Lock, LogOut, Plus, RefreshCw, Trash2 } from "lucide-react";
import { Bolt } from "@/components/Logo";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

function formatApiErrorDetail(detail) {
  if (detail == null) return "Something went wrong. Please try again.";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail))
    return detail.map((e) => (e && typeof e.msg === "string" ? e.msg : JSON.stringify(e))).filter(Boolean).join(" ");
  if (detail && typeof detail.msg === "string") return detail.msg;
  return String(detail);
}

const money = (v) => `$${((v || 0) / 100).toFixed(2)}`;
const dt = (v) =>
  v ? new Date(v).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "—";

const EMPTY_ITEM = {
  item_type: "device",
  category: "Phones",
  brand: "APPLE",
  model: "",
  sku: "",
  price: "",
  in_stock: true,
  color: "",
  color_hex: "#2C2C2E",
  grade: "A",
  grade_label: "Like New",
  storage: "",
  carrier: "Unlocked",
  battery: 100,
  image: "",
};

export default function AdminPage() {
  const [user, setUser] = useState(undefined);
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("payments");
  const [creds, setCreds] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [newItem, setNewItem] = useState(EMPTY_ITEM);
  const [savingItem, setSavingItem] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const { data: d } = await axios.get(`${API}/admin/data`, { withCredentials: true });
      setData(d);
      return true;
    } catch (err) {
      if (err.response?.status === 401) {
        setUser(null);
        setData(null);
      }
      return false;
    }
  }, []);

  useEffect(() => {
    axios
      .get(`${API}/auth/me`, { withCredentials: true })
      .then((r) => {
        setUser(r.data);
        loadData();
      })
      .catch(() => setUser(null));
  }, [loadData]);

  const onLogin = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const { data: u } = await axios.post(`${API}/auth/login`, creds, { withCredentials: true });
      setUser(u);
      await loadData();
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail));
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
    } catch (err) {
      /* cookie already cleared */
    }
    setUser(null);
    setData(null);
  };

  const deleteReview = async (id) => {
    try {
      await axios.delete(`${API}/admin/reviews/${id}`, { withCredentials: true });
      toast.success("Review deleted.");
      await loadData();
    } catch (err) {
      toast.error("Couldn't delete the review.");
    }
  };

  const addInventoryItem = async (e) => {
    e.preventDefault();
    if (savingItem) return;
    setSavingItem(true);
    try {
      const payload = {
        ...newItem,
        price: parseFloat(newItem.price) || 0,
        battery: parseInt(newItem.battery, 10) || 100,
      };
      await axios.post(`${API}/admin/inventory`, payload, { withCredentials: true });
      toast.success("Added to live inventory!");
      setNewItem(EMPTY_ITEM);
      await loadData();
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail));
    } finally {
      setSavingItem(false);
    }
  };

  const toggleInventoryStock = async (id) => {
    try {
      await axios.patch(`${API}/admin/inventory/${id}/toggle`, {}, { withCredentials: true });
      toast.success("Stock status updated.");
      await loadData();
    } catch (err) {
      toast.error("Couldn't update stock status.");
    }
  };

  const deleteInventoryItem = async (id) => {
    try {
      await axios.delete(`${API}/admin/inventory/${id}`, { withCredentials: true });
      toast.success("Item removed from inventory.");
      await loadData();
    } catch (err) {
      toast.error("Couldn't delete item.");
    }
  };

  if (user === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-ocean pt-20" data-testid="admin-checking">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/40">Checking session…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-ocean px-5 pt-20" data-testid="admin-login-page">
        <form onSubmit={onLogin} data-testid="admin-login-form" className="w-full max-w-sm border border-white/10 bg-brand-black p-8">
          <span className="grid h-10 w-10 place-items-center bg-brand-yellow">
            <Bolt className="h-5 w-5" />
          </span>
          <h1 className="mt-6 font-display text-xl font-black uppercase tracking-tight text-white">Admin access</h1>
          <p className="mt-2 text-xs text-white/45">Private area — owner only.</p>
          <div className="mt-6">
            <label htmlFor="ad-email" className="field-label">Email</label>
            <input
              id="ad-email"
              data-testid="admin-login-email"
              className="field"
              type="email"
              value={creds.email}
              onChange={(e) => setCreds((c) => ({ ...c, email: e.target.value }))}
              placeholder="admin@email.com"
              required
            />
          </div>
          <div className="mt-4">
            <label htmlFor="ad-password" className="field-label">Password</label>
            <input
              id="ad-password"
              data-testid="admin-login-password"
              className="field"
              type="password"
              value={creds.password}
              onChange={(e) => setCreds((c) => ({ ...c, password: e.target.value }))}
              placeholder="••••••••"
              required
            />
          </div>
          {error && (
            <p data-testid="admin-login-error" className="mt-4 border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs leading-relaxed text-red-300">
              {error}
            </p>
          )}
          <button
            type="submit"
            data-testid="admin-login-button"
            disabled={busy}
            className="btn-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
          <p className="mt-4 flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em] text-white/35">
            <Lock className="h-3 w-3" /> Owner access only
          </p>
        </form>
      </div>
    );
  }

  const TABS = [
    {
      id: "payments",
      label: "Payments",
      rows: data?.payments || [],
      cols: [
        { label: "Date", render: (r) => dt(r.created_at) },
        { label: "Type", render: (r) => (r.kind === "phone_deposit" ? "Deposit" : r.kind === "phone_full" ? "Phone purchase" : "Invoice") },
        { label: "Customer", render: (r) => `${r.name || "—"}${r.phone ? ` · ${r.phone}` : ""}` },
        { label: "For", render: (r) => r.device || r.purpose || "—" },
        { label: "Amount", render: (r) => money(r.amount) },
        { label: "Status", render: (r) => r.payment_status },
      ],
    },
    {
      id: "inventory",
      label: "Inventory",
      rows: data?.inventory || [],
      cols: [
        {
          label: "Status",
          render: (r) => (
            <button
              type="button"
              onClick={() => toggleInventoryStock(r.id)}
              className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider transition-colors ${
                r.in_stock
                  ? "border border-emerald-500/40 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                  : "border border-red-500/40 bg-red-500/20 text-red-300 hover:bg-red-500/30"
              }`}
            >
              {r.in_stock ? "IN STOCK" : "SOLD OUT"}
            </button>
          ),
        },
        { label: "Type / Cat", render: (r) => `${r.item_type === "accessory" ? "Accessory" : r.category} · ${r.brand || "—"}` },
        { label: "Model / Name", render: (r) => `${r.model} (${r.sku})` },
        { label: "Price", render: (r) => `$${Number(r.price || 0).toFixed(2)}` },
        { label: "Specs", render: (r) => (r.item_type === "accessory" ? "—" : `${r.storage || "—"} · ${r.color || "—"} · Grade ${r.grade || "A"} · ${r.battery || 100}%`) },
        {
          label: "",
          render: (r) => (
            <button
              type="button"
              onClick={() => deleteInventoryItem(r.id)}
              className="inline-flex items-center gap-1 text-red-400 transition-colors hover:text-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          ),
        },
      ],
    },
    {
      id: "sell",
      label: "Sell quotes",
      rows: data?.sell_quotes || [],
      cols: [
        { label: "Date", render: (r) => dt(r.created_at) },
        { label: "Name", render: (r) => r.name || "—" },
        { label: "Phone", render: (r) => r.phone || "—" },
        { label: "Device", render: (r) => r.device || "—" },
        { label: "Condition", render: (r) => r.condition || "—" },
        { label: "Storage", render: (r) => r.storage || "—" },
      ],
    },
    {
      id: "buy",
      label: "Buy quotes",
      rows: data?.buy_quotes || [],
      cols: [
        { label: "Date", render: (r) => dt(r.created_at) },
        { label: "Name", render: (r) => r.name || "—" },
        { label: "Phone", render: (r) => r.phone || "—" },
        { label: "Device", render: (r) => r.device || "—" },
        { label: "Budget", render: (r) => r.budget || "—" },
      ],
    },
    {
      id: "bookings",
      label: "Bookings",
      rows: data?.appointments || [],
      cols: [
        { label: "Requested", render: (r) => dt(r.created_at) },
        { label: "Name", render: (r) => r.name || "—" },
        { label: "Phone", render: (r) => r.phone || "—" },
        { label: "Device", render: (r) => r.device || "—" },
        { label: "Service", render: (r) => r.service || "—" },
        { label: "When", render: (r) => `${r.date || ""} · ${r.time || ""}` },
        { label: "Status", render: (r) => r.status },
      ],
    },
    {
      id: "reviews",
      label: "Reviews",
      rows: data?.reviews || [],
      cols: [
        { label: "Date", render: (r) => dt(r.created_at) },
        { label: "Name", render: (r) => r.name || "—" },
        { label: "Rating", render: (r) => `${r.rating}/5` },
        { label: "Review", render: (r) => r.text },
        { label: "Device", render: (r) => r.device || "—" },
        {
          label: "",
          render: (r) => (
            <button
              type="button"
              onClick={() => deleteReview(r.id)}
              data-testid={`admin-delete-review-${r.id}`}
              className="inline-flex items-center gap-1 text-red-400 transition-colors hover:text-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          ),
        },
      ],
    },
  ];
  const active = TABS.find((t) => t.id === tab) || TABS[0];

  return (
    <div className="min-h-screen bg-brand-ocean pb-24 pt-28" data-testid="admin-dashboard">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Private dashboard</p>
            <h1 className="mt-4 font-display text-2xl font-black uppercase tracking-tight text-white md:text-4xl">
              Everything, <span className="text-brand-yellow">at a glance.</span>
            </h1>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.15em] text-white/40">
              Signed in as {user.email}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => loadData()}
              data-testid="admin-refresh-button"
              className="btn-ghost !px-4 !py-2.5"
            >
              <RefreshCw className="h-4 w-4" /> Refresh
            </button>
            <button
              type="button"
              onClick={logout}
              data-testid="admin-logout-button"
              className="btn-ghost !px-4 !py-2.5"
            >
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-2" data-testid="admin-tabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              data-testid={`admin-tab-${t.id}`}
              className={`border px-4 py-2.5 font-sans text-xs font-extrabold uppercase tracking-[0.15em] transition-colors ${
                tab === t.id
                  ? "border-brand-yellow bg-brand-yellow text-black"
                  : "border-white/15 text-white/60 hover:border-brand-yellow/50 hover:text-brand-yellow"
              }`}
            >
              {t.label}
              <span className={`ml-2 font-mono text-[10px] ${tab === t.id ? "text-black/60" : "text-white/35"}`}>
                {t.rows.length}
              </span>
            </button>
          ))}
        </div>

        {tab === "inventory" && (
          <form onSubmit={addInventoryItem} className="mt-6 border border-white/15 bg-brand-black p-6">
            <h2 className="font-display text-sm font-black uppercase tracking-wider text-brand-yellow">
              Add Device or Accessory to Live Storefront
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="field-label">Listing Type</label>
                <select
                  className="field"
                  value={newItem.item_type}
                  onChange={(e) => setNewItem((s) => ({ ...s, item_type: e.target.value }))}
                >
                  <option value="device" className="bg-brand-black">Device (Phone/Tablet/Watch/Laptop)</option>
                  <option value="accessory" className="bg-brand-black">Accessory</option>
                </select>
              </div>
              {newItem.item_type === "device" && (
                <div>
                  <label className="field-label">Category</label>
                  <select
                    className="field"
                    value={newItem.category}
                    onChange={(e) => setNewItem((s) => ({ ...s, category: e.target.value }))}
                  >
                    <option value="Phones" className="bg-brand-black">Phones</option>
                    <option value="Tablets" className="bg-brand-black">Tablets</option>
                    <option value="Smartwatches" className="bg-brand-black">Smartwatches</option>
                    <option value="Laptops" className="bg-brand-black">Laptops</option>
                  </select>
                </div>
              )}
              <div>
                <label className="field-label">Brand</label>
                <input
                  className="field"
                  value={newItem.brand}
                  onChange={(e) => setNewItem((s) => ({ ...s, brand: e.target.value }))}
                  placeholder="APPLE"
                />
              </div>
              <div>
                <label className="field-label">{newItem.item_type === "accessory" ? "Accessory Name *" : "Model Name *"}</label>
                <input
                  className="field"
                  value={newItem.model}
                  onChange={(e) => setNewItem((s) => ({ ...s, model: e.target.value }))}
                  placeholder="iPhone 16 Pro"
                  required
                />
              </div>
              <div>
                <label className="field-label">SKU *</label>
                <input
                  className="field"
                  value={newItem.sku}
                  onChange={(e) => setNewItem((s) => ({ ...s, sku: e.target.value }))}
                  placeholder="#IF-IP16P-256"
                  required
                />
              </div>
              <div>
                <label className="field-label">Price ($) *</label>
                <input
                  className="field"
                  type="number"
                  step="0.01"
                  value={newItem.price}
                  onChange={(e) => setNewItem((s) => ({ ...s, price: e.target.value }))}
                  placeholder="949"
                  required
                />
              </div>
              {newItem.item_type === "device" && (
                <>
                  <div>
                    <label className="field-label">Color</label>
                    <input
                      className="field"
                      value={newItem.color}
                      onChange={(e) => setNewItem((s) => ({ ...s, color: e.target.value }))}
                      placeholder="Black Titanium"
                    />
                  </div>
                  <div>
                    <label className="field-label">Storage</label>
                    <input
                      className="field"
                      value={newItem.storage}
                      onChange={(e) => setNewItem((s) => ({ ...s, storage: e.target.value }))}
                      placeholder="256GB"
                    />
                  </div>
                  <div>
                    <label className="field-label">Carrier</label>
                    <input
                      className="field"
                      value={newItem.carrier}
                      onChange={(e) => setNewItem((s) => ({ ...s, carrier: e.target.value }))}
                      placeholder="Unlocked"
                    />
                  </div>
                  <div>
                    <label className="field-label">Grade</label>
                    <select
                      className="field"
                      value={newItem.grade}
                      onChange={(e) => {
                        const g = e.target.value;
                        const labels = { A: "Like New", B: "Good", C: "Fair" };
                        setNewItem((s) => ({ ...s, grade: g, grade_label: labels[g] || "Like New" }));
                      }}
                    >
                      <option value="A" className="bg-brand-black">A — Like New</option>
                      <option value="B" className="bg-brand-black">B — Good</option>
                      <option value="C" className="bg-brand-black">C — Fair</option>
                    </select>
                  </div>
                  <div>
                    <label className="field-label">Battery %</label>
                    <input
                      className="field"
                      type="number"
                      min="1"
                      max="100"
                      value={newItem.battery}
                      onChange={(e) => setNewItem((s) => ({ ...s, battery: e.target.value }))}
                    />
                  </div>
                </>
              )}
              <div className="sm:col-span-2">
                <label className="field-label">Photo URL (optional)</label>
                <input
                  className="field"
                  value={newItem.image}
                  onChange={(e) => setNewItem((s) => ({ ...s, image: e.target.value }))}
                  placeholder="https://..."
                />
              </div>
            </div>
            <button type="submit" disabled={savingItem} className="btn-primary mt-5">
              <Plus className="h-4 w-4" /> {savingItem ? "Adding…" : "Add to Buy Page"}
            </button>
          </form>
        )}

        <div className="mt-6">
          {active.rows.length === 0 ? (
            <div
              className="border border-white/10 bg-brand-surface p-10 text-center font-mono text-xs uppercase tracking-[0.2em] text-white/40"
              data-testid="admin-table-empty"
            >
              Nothing here yet.
            </div>
          ) : (
            <div className="overflow-x-auto border border-white/10">
              <table className="w-full min-w-[860px] text-left">
                <thead>
                  <tr className="bg-brand-surface">
                    {active.cols.map((c) => (
                      <th
                        key={c.label}
                        className="px-4 py-3 font-sans text-[10px] font-extrabold uppercase tracking-[0.15em] text-brand-yellow"
                      >
                        {c.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {active.rows.map((row, i) => (
                    <tr key={row.id || row.session_id || i} className="border-t border-white/5 odd:bg-brand-black even:bg-brand-surface/40">
                      {active.cols.map((c) => (
                        <td key={c.label} className="max-w-[260px] px-4 py-3 align-top font-mono text-[11px] leading-relaxed text-white/70">
                          {c.render(row)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}



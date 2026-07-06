import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { LogOut, PackagePlus, RefreshCw, Search, Trash2 } from "lucide-react";
import "./styles.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
const emptyProduct = {
  sku: "",
  name: "",
  category: "",
  price: "",
  quantity: "",
  imageUrl: "",
  description: ""
};

function App() {
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem("stockpilot_auth");
    return saved ? JSON.parse(saved) : null;
  });

  const saveAuth = (value) => {
    setAuth(value);
    localStorage.setItem("stockpilot_auth", JSON.stringify(value));
  };

  const logout = () => {
    setAuth(null);
    localStorage.removeItem("stockpilot_auth");
  };

  return auth ? <Dashboard auth={auth} logout={logout} /> : <AuthScreen saveAuth={saveAuth} />;
}

function AuthScreen({ saveAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const payload = mode === "register" ? form : { email: form.email, password: form.password };
      const response = await fetch(`${API_URL}/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await readJson(response);
      if (!response.ok) throw new Error(data.message || "Authentication failed.");
      saveAuth(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-layout">
      <section className="auth-panel">
        <div>
          <p className="eyebrow">Full-stack technical test</p>
          <h1>StockPilot</h1>
          <p className="subtitle">Inventory management with Spring Boot REST API, JWT login, SQL database, and React frontend.</p>
        </div>

        <div className="mode-switch" role="tablist">
          <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Login</button>
          <button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>Register</button>
        </div>

        <form onSubmit={submit} className="form-grid">
          {mode === "register" && (
            <label>
              Name
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </label>
          )}
          <label>
            Email
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </label>
          <label>
            Password
            <input type="password" minLength="6" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="primary-button" disabled={loading}>{loading ? "Please wait..." : mode === "login" ? "Login" : "Create account"}</button>
        </form>
      </section>
    </main>
  );
}

function Dashboard({ auth, logout }) {
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ totalElements: 0, totalPages: 0, number: 0 });
  const [query, setQuery] = useState({ search: "", category: "", sort: "updatedAt,desc", page: 0 });
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const headers = useMemo(() => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${auth.token}`
  }), [auth.token]);

  const fetchProducts = async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({
      page: query.page,
      size: 12,
      sort: query.sort
    });
    if (query.search) params.set("search", query.search);
    if (query.category) params.set("category", query.category);

    try {
      const response = await fetch(`${API_URL}/products?${params}`, { headers });
      const data = await readJson(response);
      if (!response.ok) throw new Error(data.message || "Unable to load products.");
      const page = data.page || data;
      setProducts(data.content || []);
      setMeta({
        totalElements: page.totalElements || 0,
        totalPages: page.totalPages || 0,
        number: page.number || 0
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [query]);

  const submitProduct = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    const payload = {
      ...form,
      price: Number(form.price),
      quantity: Number(form.quantity)
    };

    try {
      const response = await fetch(`${API_URL}/products${editingId ? `/${editingId}` : ""}`, {
        method: editingId ? "PUT" : "POST",
        headers,
        body: JSON.stringify(payload)
      });
      const data = await readJson(response);
      if (!response.ok) throw new Error(data.message || "Unable to save product.");
      setForm(emptyProduct);
      setEditingId(null);
      setMessage(editingId ? "Product updated." : "Product created.");
      fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const editProduct = (product) => {
    setEditingId(product.id);
    setForm({
      sku: product.sku,
      name: product.name,
      category: product.category,
      price: product.price,
      quantity: product.quantity,
      imageUrl: product.imageUrl || "",
      description: product.description || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteProduct = async (id) => {
    if (!confirm("Delete this product?")) return;
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/products/${id}`, { method: "DELETE", headers });
      if (!response.ok) {
        const data = await readJson(response);
        throw new Error(data.message || "Unable to delete product.");
      }
      setMessage("Product deleted.");
      fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const categories = [...new Set(products.map((item) => item.category))];
  const totalValue = products.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
  const lowStock = products.filter((item) => item.quantity <= 5).length;

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Welcome, {auth.name}</p>
          <h1>Inventory Dashboard</h1>
        </div>
        <button className="ghost-button" onClick={logout}><LogOut size={18} /> Logout</button>
      </header>

      <section className="stats-grid">
        <Stat label="Total products" value={meta.totalElements || products.length} />
        <Stat label="Low stock" value={lowStock} />
        <Stat label="Visible stock value" value={formatMoney(totalValue)} />
      </section>

      <section className="workspace">
        <form className="product-form" onSubmit={submitProduct}>
          <div className="section-title">
            <PackagePlus size={20} />
            <h2>{editingId ? "Edit product" : "Add product"}</h2>
          </div>
          <div className="form-grid two">
            <Input label="SKU" value={form.sku} onChange={(sku) => setForm({ ...form, sku })} required />
            <Input label="Name" value={form.name} onChange={(name) => setForm({ ...form, name })} required />
            <Input label="Category" value={form.category} onChange={(category) => setForm({ ...form, category })} required />
            <Input label="Price" type="number" min="0" step="0.01" value={form.price} onChange={(price) => setForm({ ...form, price })} required />
            <Input label="Quantity" type="number" min="0" value={form.quantity} onChange={(quantity) => setForm({ ...form, quantity })} required />
            <Input label="Image URL" value={form.imageUrl} onChange={(imageUrl) => setForm({ ...form, imageUrl })} />
          </div>
          <label>
            Description
            <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows="3" />
          </label>
          {error && <p className="error">{error}</p>}
          {message && <p className="success">{message}</p>}
          <div className="actions">
            <button className="primary-button">{editingId ? "Save changes" : "Add product"}</button>
            {editingId && <button type="button" className="ghost-button" onClick={() => { setEditingId(null); setForm(emptyProduct); }}>Cancel</button>}
          </div>
        </form>

        <section className="list-area">
          <div className="filters">
            <label className="search-box">
              <Search size={18} />
              <input placeholder="Search name or SKU" value={query.search} onChange={(e) => setQuery({ ...query, search: e.target.value, page: 0 })} />
            </label>
            <select value={query.category} onChange={(e) => setQuery({ ...query, category: e.target.value, page: 0 })}>
              <option value="">All categories</option>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
            <select value={query.sort} onChange={(e) => setQuery({ ...query, sort: e.target.value, page: 0 })}>
              <option value="updatedAt,desc">Recently updated</option>
              <option value="name,asc">Name A-Z</option>
              <option value="quantity,asc">Lowest stock</option>
              <option value="price,desc">Highest price</option>
            </select>
            <button className="icon-button" onClick={fetchProducts} type="button" title="Refresh"><RefreshCw size={18} /></button>
          </div>

          {loading ? <p className="empty">Loading products...</p> : products.length === 0 ? <p className="empty">No products yet.</p> : (
            <div className="product-grid">
              {products.map((product) => (
                <article className="product-card" key={product.id}>
                  {product.imageUrl ? <img src={product.imageUrl} alt={product.name} /> : <div className="image-fallback">{product.name.slice(0, 2).toUpperCase()}</div>}
                  <div className="product-card-body">
                    <div>
                      <span className="pill">{product.category}</span>
                      <h3>{product.name}</h3>
                      <p>{product.sku}</p>
                    </div>
                    <div className="product-meta">
                      <strong>{formatMoney(product.price)}</strong>
                      <span className={product.quantity <= 5 ? "stock low" : "stock"}>{product.quantity} pcs</span>
                    </div>
                    {product.description && <p className="description">{product.description}</p>}
                    <div className="actions">
                      <button className="ghost-button" onClick={() => editProduct(product)}>Edit</button>
                      <button className="danger-button" onClick={() => deleteProduct(product.id)}><Trash2 size={16} /> Delete</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="pagination">
            <button className="ghost-button" disabled={query.page === 0} onClick={() => setQuery({ ...query, page: query.page - 1 })}>Previous</button>
            <span>Page {meta.number + 1} of {Math.max(meta.totalPages, 1)}</span>
            <button className="ghost-button" disabled={meta.totalPages === 0 || query.page >= meta.totalPages - 1} onClick={() => setQuery({ ...query, page: query.page + 1 })}>Next</button>
          </div>
        </section>
      </section>
    </main>
  );
}

function Input({ label, value, onChange, ...props }) {
  return (
    <label>
      {label}
      <input value={value} onChange={(event) => onChange(event.target.value)} {...props} />
    </label>
  );
}

function Stat({ label, value }) {
  return (
    <article className="stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

async function readJson(response) {
  const text = await response.text();
  return text ? JSON.parse(text) : {};
}

function formatMoney(value) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value || 0);
}

createRoot(document.getElementById("root")).render(<App />);

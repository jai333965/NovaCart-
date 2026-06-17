import { useState, useEffect, useRef } from "react";


const API = "https://cdn.jsdelivr.net/gh/adarshahelvar/NovaCart/products.json";
const BG = {
  h: "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=1800&q=80",
  l: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1100&q=80",
  r: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1100&q=80"
};
const CATS = ["All categories", "Beauty", "Electronics", "Fashion", "Home", "Outdoor", "Sports"];
const PG = 10;
const hash = s => btoa(encodeURIComponent(s));
const jls = (k, fb) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? fb;
  } catch {
    return fb;
  }
};

// CUSTOM HOOKS 
function useToast() {
  const [toasts, setToasts] = useState([]);
  const toast = (msg, type = "success") => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  };
  return [toasts, toast];
}

function useCart() {
  const [cart, setCart] = useState(() => jls("nc_cart", []));
  
  useEffect(() => localStorage.setItem("nc_cart", JSON.stringify(cart)), [cart]);
  
  const add = p => setCart(c => {
    const ex = c.find(i => i.id === p.id);
    return ex 
      ? c.map(i => i.id === p.id ? { ...i, qty: i.qty + 1 } : i)
      : [...c, { ...p, qty: 1 }];
  });
  
  const remove = id => setCart(c => c.filter(i => i.id !== id));
  const qty = (id, d) => setCart(c => c.map(i => i.id === id ? { ...i, qty: Math.max(1, i.qty + d) } : i));
  const clear = () => setCart([]);
  
  return { cart, add, remove, qty, clear };
}

function useProducts(search, cat, sort) {
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  
  useEffect(() => {
    fetch(API)
      .then(r => r.json())
      .then(d => {
        setAll(Array.isArray(d) ? d : Object.values(d));
        setLoading(false);
      })
      .catch(() => {
        setError("Could not load products.");
        setLoading(false);
      });
  }, []);
  
  useEffect(() => setPage(1), [search, cat, sort]);
  
  const filtered = [...all]
    .filter(p => (!search || (p.name + p.description).toLowerCase().includes(search.toLowerCase())) && 
                 (cat === "All categories" || p.category?.toLowerCase() === cat.toLowerCase()))
    .sort((a, b) => sort === "price-asc" ? a.price - b.price
                     : sort === "price-desc" ? b.price - a.price
                     : sort === "rating" ? b.rating - a.rating : 0);
  
  return {
    paginated: filtered.slice((page - 1) * PG, page * PG),
    filtered,
    loading,
    error,
    page,
    setPage,
    totalPages: Math.ceil(filtered.length / PG)
  };
}

// TOAST COMPONENT
const TC = { success: "text-bg-success", error: "text-bg-danger", info: "text-bg-info" };

function Toasts({ toasts }) {
  return (
    <div className="position-fixed top-0 end-0 p-3" style={{ zIndex: 9999, marginTop: 70 }}>
      {toasts.map(t => (
        <div key={t.id} className={`toast show align-items-center border-0 mb-2 ${TC[t.type]}`} role="alert">
          <div className="d-flex">
            <div className="toast-body fw-semibold">{t.msg}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

//  NAVBAR COMPONENT 
function Navbar({ page, nav, user, cartCount, openCart, search, setSearch, cat, setCat, sort, setSort, onLogout }) {
  const [catOpen, setCatOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const ref = useRef();
  
  useEffect(() => {
    const fn = e => { if (ref.current && !ref.current.contains(e.target)) setCatOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);
  
  return (
    <nav className="navbar navbar-light bg-white border-bottom shadow-sm fixed-top" style={{ zIndex: 200 }}>
      <div className="container-xl">
        <span className="navbar-brand fw-black fs-4 mb-0 text-dark" 
        style={{ cursor: "pointer", fontWeight: 900, letterSpacing: "-0.5px" }} onClick={() => nav("shop")}>NovaCart</span>
        
        <div className="d-none d-md-flex align-items-center gap-3 ms-3">
          {["shop", "about"].map(p => (
            <span key={p} onClick={() => nav(p)} 
            className={`text-capitalize fw-medium small ${page === p ? "text-dark border-bottom border-2 border-dark" : "text-muted"}`}
             style={{ cursor: "pointer", paddingBottom: 2 }}>
              {p}</span>
          ))}
        </div>
        
        <div className="d-flex align-items-center gap-2 ms-auto flex-wrap">
          {/* Search */}
          <div className="d-flex align-items-center">
            {showSearch && (
              <input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…" className="form-control form-control-sm" style={{ width: 160, borderRadius: "6px 0 0 6px", borderRight: "none" }} />
            )}
            <button className="btn btn-outline-secondary btn-sm" style={{ borderRadius: showSearch ? "0 6px 6px 0" : 6 }} onClick={() => { showSearch ? (setShowSearch(false), setSearch("")) : setShowSearch(true); }}>
              {showSearch ? "✕" : "🔍"}
            </button>
          </div>
          
          {/* Category Filter */}
          <div className="position-relative d-none d-md-block" ref={ref}>
            <button className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1" onClick={() => setCatOpen(o => !o)}>
              {cat} <span>▾</span>
            </button>
            {catOpen && (
              <div className="position-absolute bg-white border rounded shadow" style={{ top: "calc(100% + 4px)", right: 0, minWidth: 170, zIndex: 300 }}>
                {CATS.map(c => (
                  <div key={c} onClick={() => { setCat(c); setCatOpen(false); }} className={`px-3 py-2 small fw-medium ${c === cat ? "bg-primary text-white" : "text-dark"}`} 
                  style={{ cursor: "pointer" }} onMouseEnter={e => { if (c !== cat) e.currentTarget.classList.add("bg-light"); }} onMouseLeave={e => e.currentTarget.classList.remove("bg-light")}>
                    {c}
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* User Section */}
          {user ? (
            <div className="d-none d-md-flex align-items-center gap-2">
              <span className="small fw-semibold text-dark">👋 {user.name.split(" ")[0]}</span>
              <button className="btn btn-outline-secondary btn-sm" onClick={onLogout}>Logout</button>
            </div>
          ) : (
            <div className="d-none d-md-flex gap-2">
              <button className="btn btn-outline-secondary btn-sm" onClick={() => nav("login")}>Login</button>
              <button className="btn btn-dark btn-sm" onClick={() => nav("register")}>Register</button>
            </div>
          )}
          
          {/* Cart Button */}
          <button className="btn btn-dark btn-sm position-relative" onClick={openCart} style={{ minWidth: 40 }}>
            🛒
            {cartCount > 0 && (
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: 10 }}>
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </button>
          
          {/* Mobile Menu Button */}
          <button className="btn btn-outline-secondary btn-sm d-md-none" onClick={() => setNavOpen(o => !o)}>☰</button>
        </div>
      </div>
      
      {/* Mobile Menu */}
      {navOpen && (
        <div className="container-xl d-md-none border-top pt-2 pb-2">
          {["shop", "about"].map(p => (
            <div key={p} className="py-2 text-capitalize fw-medium small text-dark" style={{ cursor: "pointer" }} onClick={() => { nav(p); setNavOpen(false); }}>
              {p}
            </div>
          ))}
          <div className="mb-2">
            <select className="form-select form-select-sm" value={cat} onChange={e => { setCat(e.target.value); setNavOpen(false); }}>
              {CATS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          {user ? (
            <button className="btn btn-outline-secondary btn-sm w-100" onClick={() => { onLogout(); setNavOpen(false); }}>
              Logout ({user.name.split(" ")[0]})
            </button>
          ) : (
            <div className="d-flex gap-2">
              <button className="btn btn-outline-secondary btn-sm flex-fill" onClick={() => { nav("login"); setNavOpen(false); }}>Login</button>
              <button className="btn btn-dark btn-sm flex-fill" onClick={() => { nav("register"); setNavOpen(false); }}>Register</button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

//PRODUCT CARD COMPONENT 
function PCard({ p, onAdd }) {
  const [err, setErr] = useState(false);
  return (
    <div className="card h-100 border-0 shadow-sm" style={{ borderRadius: 12, overflow: "hidden", transition: "transform .2s,box-shadow .2s" }} onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,.13)"; }} onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
      <div style={{ height: 190, overflow: "hidden", background: "#f1f5f9" }}>
        <img src={err ? `https://picsum.photos/seed/${p.id}/400/300` : p.image} alt={p.name} onError={() => setErr(true)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div className="card-body d-flex flex-column gap-2 p-3">
        <div className="d-flex justify-content-between align-items-center">
          <span className="badge rounded-pill" style={{ background: "#ccfbf1", color: "#0d9488", fontSize: 10, fontWeight: 700, textTransform: "capitalize" }}>
            {p.category || "General"}
          </span>
          <span className="small fw-bold text-warning">⭐ {(p.rating || 4).toFixed(1)}</span>
        </div>
        <h6 className="card-title mb-0 fw-bold" style={{ color: "#0f172a", fontSize: 14, lineHeight: 1.3 }}>{p.name}</h6>
        <p className="card-text text-muted flex-grow-1" style={{ fontSize: 12, lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {p.description}
        </p>
        <div className="d-flex justify-content-between align-items-center mt-1">
          <span className="fw-bold fs-5" style={{ color: "#0f172a" }}>${(p.price || 0).toFixed(2)}</span>
          <button className="btn btn-dark btn-sm d-flex align-items-center gap-1" style={{ fontSize: 12 }} onClick={() => onAdd(p)}>📦 Add</button>
        </div>
      </div>
    </div>
  );
}

// CART COMPONENTS 
function CItem({ item: i, onRemove, onQty }) {
  const [err, setErr] = useState(false);
  return (
    <div className="d-flex gap-3 pb-3 mb-3 border-bottom">
      <img src={err ? `https://picsum.photos/seed/${i.id}/80` : i.image} alt={i.name} onError={() => setErr(true)} className="rounded" style={{ width: 60, height: 60, objectFit: "cover", flexShrink: 0, background: "#f1f5f9" }} />
      <div className="flex-grow-1 min-w-0">
        <p className="mb-0 fw-bold small text-truncate text-dark">{i.name}</p>
        <p className="text-muted mb-2" style={{ fontSize: 11 }}>${i.price.toFixed(2)} each</p>
        <div className="d-flex justify-content-between align-items-center">
          <div className="btn-group btn-group-sm border rounded" style={{ overflow: "hidden" }}>
            <button className="btn btn-light border-0 px-2 py-1" onClick={() => onQty(i.id, -1)}>−</button>
            <span className="px-2 d-flex align-items-center small fw-semibold">{i.qty}</span>
            <button className="btn btn-light border-0 px-2 py-1" onClick={() => onQty(i.id, 1)}>+</button>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="fw-bold small">${(i.price * i.qty).toFixed(2)}</span>
            <button className="btn btn-link text-danger p-0 border-0" onClick={() => onRemove(i.id)} style={{ fontSize: 13 }}>🗑</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CartPanel({ cart, onClose, onRemove, onQty, onClear, toast }) {
  const sub = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const ship = sub > 0 ? 8.5 : 0;
  
  return (
    <div className="bg-white d-flex flex-column" style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: 420, maxWidth: "95vw", boxShadow: "-4px 0 28px rgba(0,0,0,.13)" }}>
      <div className="d-flex justify-content-between align-items-center p-4 border-bottom">
        <div>
          <h5 className="fw-bold mb-0">Shopping Cart</h5>
          <p className="text-muted small mb-0">{cart.reduce((s, i) => s + i.qty, 0)} items</p>
        </div>
        <button className="btn btn-link text-secondary p-0" onClick={onClose}>✕</button>
      </div>
      
      <div className="flex-grow-1 overflow-auto p-4">
        {cart.length === 0 ? (
          <div className="text-center py-5">
            <div style={{ fontSize: 48 }}>🛍️</div>
            <p className="text-muted mt-3 fw-semibold">Your cart is empty</p>
          </div>
        ) : (
          cart.map(item => <CItem key={item.id} item={item} onRemove={onRemove} onQty={onQty} />)
        )}
      </div>
      
      {cart.length > 0 && (
        <div className="border-top p-4">
          {[["Subtotal", sub], ["Shipping", ship]].map(([l, v]) => (
            <div key={l} className="d-flex justify-content-between mb-2">
              <span className="text-muted small">{l}</span>
              <span className="small fw-semibold">${v.toFixed(2)}</span>
            </div>
          ))}
          <div className="d-flex justify-content-between border-top pt-3 mb-3">
            <span className="fw-bold">Total</span>
            <span className="fw-bold">${(sub + ship).toFixed(2)}</span>
          </div>
          <button className="btn btn-outline-danger w-100 mb-2 btn-sm fw-bold" onClick={onClear}>Clear Cart</button>
          <button className="btn btn-dark w-100 fw-bold" onClick={() => toast("🎉 Order placed! (Demo)")}>Checkout</button>
        </div>
      )}
    </div>
  );
}

// AUTHENTICATION COMPONENTS 
function AuthWrap({ bg, label, heading, sub, children }) {
  return (
    <div className="d-flex justify-content-center align-items-center min-vh-100 bg-light px-3" style={{ paddingTop: 64 }}>
      <div className="row g-0 bg-white rounded-3 shadow-lg overflow-hidden w-100" style={{ maxWidth: 860 }}>
        <div className="col-md-5 d-none d-md-flex flex-column justify-content-end p-4" style={{ background: `linear-gradient(rgba(0,0,0,.4),rgba(0,0,0,.4)),url('${bg}') center/cover no-repeat`, minHeight: 460 }}>
          <p className="text-uppercase fw-bold mb-2" style={{ color: "#20c997", fontSize: 10, letterSpacing: 2 }}>{label}</p>
          <h4 className="text-white fw-bold mb-2" style={{ lineHeight: 1.35 }}>{heading}</h4>
          <p className="small mb-0" style={{ color: "rgba(255,255,255,.75)", lineHeight: 1.6 }}>{sub}</p>
        </div>
        <div className="col-md-7 p-5 d-flex flex-column justify-content-center">{children}</div>
      </div>
    </div>
  );
}

function LoginPage({ nav, toast, setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  
  const handleLogin = () => {
    if (!email.trim() || !password.trim()) return toast("Please fill all fields", "error");
    const users = jls("nc_users", []);
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return toast("No account found", "error");
    if (user.password !== hash(password)) return toast("Incorrect password", "error");
    const usr = { name: user.name, email: user.email };
    setUser(usr);
    if (remember) localStorage.setItem("nc_user", JSON.stringify(usr));
    toast(`Welcome back, ${user.name}! 🎉`);
    nav("shop");
  };
  
  return (
    <AuthWrap bg={BG.l} label="Welcome Back" heading="Access your cart and continue shopping faster." sub="Demo account stored locally in this browser.">
      <h3 className="fw-black mb-1">Login</h3>
      <p className="text-muted small mb-4">Enter your registered email and password.</p>
      <div className="mb-3">
        <label className="form-label small fw-semibold">Email address</label>
        <input type="email" className="form-control" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
      </div>
      <div className="mb-3">
        <label className="form-label small fw-semibold">Password</label>
        <input type="password" className="form-control" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && handleLogin()} />
      </div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="form-check mb-0">
          <input type="checkbox" className="form-check-input" id="rm" checked={remember} onChange={e => setRemember(e.target.checked)} />
          <label className="form-check-label small" htmlFor="rm">Remember me</label>
        </div>
        <span className="small text-muted text-decoration-underline" style={{ cursor: "pointer" }} onClick={() => nav("register")}>Create account</span>
      </div>
      <button className="btn btn-dark w-100 py-2 fw-bold" onClick={handleLogin}>Login</button>
    </AuthWrap>
  );
}

function RegisterPage({ nav, toast }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "", terms: false });
  const set = k => e => setForm(p => ({ ...p, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  
  const handleRegister = () => {
    const { name, email, password, confirmPassword, terms } = form;
    if (!name.trim() || !email.trim() || !password || !confirmPassword) return toast("Please fill all fields", "error");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast("Invalid email address", "error");
    if (password.length < 8) return toast("Password must be at least 8 characters", "error");
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/.test(password)) return toast("Password needs uppercase, lowercase, number & symbol", "error");
    if (password !== confirmPassword) return toast("Passwords do not match", "error");
    if (!terms) return toast("Please agree to the terms", "error");
    
    const users = jls("nc_users", []);
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) return toast("Email already registered", "error");
    
    localStorage.setItem("nc_users", JSON.stringify([...users, { name: name.trim(), email: email.toLowerCase(), password: hash(password) }]));
    toast("Account created! Please login 🎉");
    nav("login");
  };
  
  return (
    <AuthWrap bg={BG.r} label="Join NovaCart" heading="Create an account with practical validation." sub="Front-end demo using browser storage.">
      <h3 className="fw-black mb-1">Create account</h3>
      <p className="text-muted small mb-4">Use a strong password to register.</p>
      <div className="mb-3">
        <label className="form-label small fw-semibold">Full name</label>
        <input type="text" className="form-control" placeholder="John Doe" value={form.name} onChange={set("name")} />
      </div>
      <div className="mb-3">
        <label className="form-label small fw-semibold">Email address</label>
        <input type="email" className="form-control" placeholder="you@example.com" value={form.email} onChange={set("email")} />
      </div>
      <div className="mb-3">
        <label className="form-label small fw-semibold">Password</label>
        <input type="password" className="form-control" placeholder="Min. 8 chars" value={form.password} onChange={set("password")} />
        <div className="form-text">Uppercase, lowercase, number, and symbol required.</div>
      </div>
      <div className="mb-3">
        <label className="form-label small fw-semibold">Confirm password</label>
        <input type="password" className="form-control" placeholder="Re-enter password" value={form.confirmPassword} onChange={set("confirmPassword")} onKeyDown={e => e.key === "Enter" && handleRegister()} />
      </div>
      <div className="form-check mb-4">
        <input type="checkbox" className="form-check-input" id="terms" checked={form.terms} onChange={set("terms")} />
        <label className="form-check-label small" htmlFor="terms">I agree to the NovaCart terms</label>
      </div>
      <button className="btn btn-dark w-100 py-2 fw-bold mb-3" onClick={handleRegister}>Create account</button>
      <p className="text-center small text-muted mb-0">
        Already registered? <span className="fw-bold text-dark text-decoration-underline" style={{ cursor: "pointer" }} onClick={() => nav("login")}>Login</span>
      </p>
    </AuthWrap>
  );
}

//  SHOP PAGE 
function ShopPage({ search, cat, sort, setSort, addToCart }) {
  const { paginated, filtered, loading, error, page, setPage, totalPages } = useProducts(search, cat, sort);
  
  return (
    <div>
      {/* Hero Section */}
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-4 p-5" style={{ minHeight: 480, background: `linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.55)),url('${BG.h}') center/cover no-repeat` }}>
        <div style={{ flex: 1, minWidth: 260 }}>
          <p className="fw-bold text-uppercase mb-3" style={{ color: "#20c997", fontSize: 11, letterSpacing: 2 }}>New Collection</p>
          <h1 className="text-white fw-black mb-3" style={{ fontSize: 36, lineHeight: 1.2, maxWidth: 500 }}>Shop reliable products for everyday work and life.</h1>
        </div>
        <div className="d-flex border border-white rounded-3 overflow-hidden" style={{ background: "rgba(0,0,0,.45)", backdropFilter: "blur(8px)" }}>
          {[["50", "Products"], ["5", "Pages"], ["24h", "Dispatch"]].map(([v, l], i) => (
            <div key={l} className="text-center text-white px-4 py-3" style={{ borderLeft: i > 0 ? "1px solid rgba(255,255,255,.2)" : "none" }}>
              <div className="fw-black fs-4">{v}</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,.7)", marginTop: 2 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Products Section */}
      <div className="container-xl py-5">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h4 className="fw-black mb-0">Products</h4>
            <p className="text-muted small mb-0">
              {loading ? "Loading…" : filtered.length === 0 ? "No products found" : `Showing ${(page - 1) * PG + 1}–${Math.min(page * PG, filtered.length)} of ${filtered.length}`}
            </p>
          </div>
          <select className="form-select form-select-sm" style={{ minWidth: 190, width: "auto" }} value={sort} onChange={e => setSort(e.target.value)}>
            {[["featured", "Featured"], ["price-asc", "Price: Low to High"], ["price-desc", "Price: High to Low"], ["rating", "Top Rated"]].map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        
        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-secondary mb-3" role="status" />
            <p className="text-muted">Loading products…</p>
          </div>
        )}
        
        {error && <div className="alert alert-danger">{error}</div>}
        
        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-5">
            <p className="text-muted">No products found.</p>
          </div>
        )}
        
        {!loading && !error && paginated.length > 0 && (
          <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 row-cols-xl-5 g-3">
            {paginated.map(p => (
              <div key={p.id} className="col">
                <PCard p={p} onAdd={addToCart} />
              </div>
            ))}
          </div>
        )}
        
        {totalPages > 1 && (
          <nav className="d-flex justify-content-center mt-5">
            <ul className="pagination pagination-sm flex-wrap">
              <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
                <button className="page-link" onClick={() => setPage(p => p - 1)}>Previous</button>
              </li>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <li key={p} className={`page-item ${page === p ? "active" : ""}`}>
                  <button className="page-link" onClick={() => setPage(p)}>{p}</button>
                </li>
              ))}
              <li className={`page-item ${page === totalPages ? "disabled" : ""}`}>
                <button className="page-link" onClick={() => setPage(p => p + 1)}>Next</button>
              </li>
            </ul>
          </nav>
        )}
      </div>
    </div>
  );
}

//  ABOUT PAGE 
function AboutPage() {
  const features = [
    { icon: "⚡", title: "Fast Catalog", desc: "Loaded from JSON with search, filter, sort, and pagination." },
    { icon: "🛍️", title: "Persistent Cart", desc: "Cart saved in localStorage — survives page refreshes." },
    { icon: "🛡️", title: "Account Flow", desc: "Registration & login with validation, hashing, sessions." }
    
  ];
  
  return (
    <div>
      <div className="py-5 px-4" style={{ background: "#0f172a" }}>
        <div className="container-xl d-flex gap-5 flex-wrap align-items-center py-4">
          <div style={{ flex: 1, minWidth: 260 }}>
            <p className="fw-bold text-uppercase mb-3" style={{ color: "#20c997", fontSize: 11, letterSpacing: 2 }}>About NovaCart</p>
            <h1 className="fw-black text-white mb-3" style={{ fontSize: 34, lineHeight: 1.2 }}>A polished front-end ecommerce experience.</h1>
            <p style={{ color: "rgba(255,255,255,.7)", fontSize: 14, lineHeight: 1.7, maxWidth: 460 }}>Demonstrates product APIs, persistent carts, pagination, account flows, and responsive design.</p>
          </div>
          <img src={BG.r} alt="About" className="rounded-3" style={{ flex: "0 0 360px", maxWidth: "100%", height: 260, objectFit: "cover" }} />
        </div>
      </div>
      <div className="container-xl py-5">
        <div className="row g-4">
          {features.map(({ icon, title, desc }) => (
            <div key={title} className="col-md-4">
              <div className="card border h-100 p-4 shadow-sm">
                <div className="mb-3 d-flex align-items-center justify-content-center rounded-3" style={{ width: 44, height: 44, background: "#ccfbf1", fontSize: 20 }}>{icon}</div>
                <h5 className="fw-bold mb-2">{title}</h5>
                <p className="text-muted small mb-0" style={{ lineHeight: 1.65 }}>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// MAIN APP COMPONENT 
export default function NovaCart() {
  const [page, setPage] = useState("shop");
  const [cartOpen, setCartOpen] = useState(false);
  const [user, setUser] = useState(() => jls("nc_user", null));
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All categories");
  const [sort, setSort] = useState("featured");
  const [toasts, toast] = useToast();
  const { cart, add, remove, qty, clear } = useCart();
  
  const navigate = p => { setPage(p); window.scrollTo(0, 0); };
  const logout = () => { setUser(null); localStorage.removeItem("nc_user"); toast("Logged out", "info"); };
  
  const addToCart = p => {
    add(p);
    toast(cart.find(i => i.id === p.id) ? `${p.name} — qty updated!` : `✓ ${p.name} added!`);
  };
  
  const removeFromCart = id => { remove(id); toast("Item removed", "info"); };
  const clearCart = () => { if (!cart.length) return toast("Cart is already empty", "info"); clear(); toast("Cart cleared!", "info"); };
  
  return (
    <>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" />
      <Toasts toasts={toasts} />
      
      <Navbar 
        page={page} nav={navigate} user={user} 
        cartCount={cart.reduce((s, i) => s + i.qty, 0)} 
        openCart={() => setCartOpen(true)} onLogout={logout}
        search={search} setSearch={setSearch} cat={cat} setCat={setCat} sort={sort} setSort={setSort}
      />
      
      <div style={{ paddingTop: 64 }}>
        {page === "shop" && <ShopPage search={search} cat={cat} sort={sort} setSort={setSort} addToCart={addToCart} />}
        {page === "about" && <AboutPage />}
        {page === "login" && <LoginPage nav={navigate} toast={toast} setUser={setUser} />}
        {page === "register" && <RegisterPage nav={navigate} toast={toast} />}
      </div>
      
      {cartOpen && (
        <div className="position-fixed" style={{ inset: 0, zIndex: 1050 }}>
          <div className="position-absolute" style={{ inset: 0, background: "rgba(0,0,0,.5)" }} onClick={() => setCartOpen(false)} />
          <CartPanel cart={cart} onClose={() => setCartOpen(false)} onRemove={removeFromCart} onQty={qty} onClear={clearCart} toast={toast} />
        </div>
      )}
    </>
  );
}
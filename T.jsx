import { useState, useEffect } from "react";

const API = "https://cdn.jsdelivr.net/gh/adarshahelvar/NovaCart/products.json";
const BG = "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=1800&q=80";

const hash = s => btoa(encodeURIComponent(s));
const load = k => JSON.parse(localStorage.getItem(k)) ?? null;
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

// --- Helper: useCart -------------------------------------------------
const useCart = () => {
  const [cart, setCart] = useState(() => load("nc_cart") || []);
  useEffect(() => save("nc_cart", cart), [cart]);
  return {
    cart,
    add: p => setCart(c => c.find(i => i.id === p.id) ? c.map(i => i.id === p.id ? {...i, qty: i.qty+1} : i) : [...c, {...p, qty: 1}]),
    remove: id => setCart(c => c.filter(i => i.id !== id)),
    qty: (id, d) => setCart(c => c.map(i => i.id === id ? {...i, qty: Math.max(1, i.qty+d)} : i)),
    clear: () => setCart([]),
  };
};

// --- Main App --------------------------------------------------------
export default function NovaCart() {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [page, setPage] = useState(1);
  const [cat, setCat] = useState("All");
  const [sort, setSort] = useState("default");
  const [search, setSearch] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [user, setUser] = useState(() => load("nc_user"));
  const [toast, setToast] = useState(null);

  //  React-controlled modal state (replaces Bootstrap JS modals)
  const [showLogin, setShowLogin] = useState(false);
  const [showReg, setShowReg] = useState(false);

  //  Controlled inputs (replaces document.getElementById DOM querying)
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPw, setLoginPw] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPw, setRegPw] = useState("");
  const [regCp, setRegCp] = useState("");

  const { cart, add, remove, qty, clear } = useCart();

  // Load products
  useEffect(() => {
    fetch(API).then(r => r.json()).then(d => setProducts(Array.isArray(d) ? d : Object.values(d))).catch(() => setProducts([]));
  }, []);

  // Filter & sort
  useEffect(() => {
    let list = products.filter(p =>
      (!search || p.name.toLowerCase().includes(search.toLowerCase())) &&
      (cat === "All" || p.category === cat)
    );
    if (sort === "price_asc") list.sort((a,b) => a.price - b.price);
    if (sort === "price_desc") list.sort((a,b) => b.price - a.price);
    if (sort === "rating") list.sort((a,b) => b.rating - a.rating);
    setFiltered(list);
    setPage(1);
  }, [products, search, cat, sort]);

  const itemsPerPage = 10;
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginated = filtered.slice((page-1)*itemsPerPage, page*itemsPerPage);

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(null), 2500); };
  const addToCart = p => { add(p); showToast(`✓ ${p.name} added`); };

  // Auth
  const login = (email, pw) => {
    const users = load("nc_users") || [];
    const u = users.find(u => u.email === email);
    if (!u || u.password !== hash(pw)) return showToast("Invalid credentials");
    setUser({ name: u.name, email: u.email });
    save("nc_user", { name: u.name, email: u.email });
    showToast(`Welcome ${u.name}`);
  };
  const register = (name, email, pw, confirm) => {
    if (!name || !email || !pw || pw !== confirm) return showToast("Invalid form");
    const users = load("nc_users") || [];
    if (users.find(u => u.email === email)) return showToast("Email exists");
    save("nc_users", [...users, { name, email, password: hash(pw) }]);
    showToast("Registered! Please login.");
  };
  const logout = () => { setUser(null); localStorage.removeItem("nc_user"); showToast("Logged out"); };

  const categories = ["All", ...new Set(products.map(p => p.category))];

  return (
    <>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" />
      <div className="min-vh-100 bg-light">

        {/* Navbar */}
        <nav className="navbar navbar-expand-md bg-white shadow-sm fixed-top">
          <div className="container">
            <span className="navbar-brand fw-bold">NovaCart</span>
            <div className="d-flex gap-2">
              <input className="form-control form-control-sm" style={{width:140}}
                placeholder="Search" value={search} onChange={e => setSearch(e.target.value)} />
              <select className="form-select form-select-sm w-auto" value={cat} onChange={e => setCat(e.target.value)}>
                {categories.map(c => <option key={c}>{c}</option>)}
              </select>
              {user ? (
                <div className="dropdown">
                  <button className="btn btn-sm btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown">
                    {user.name.split(" ")[0]}
                  </button>
                  <ul className="dropdown-menu">
                    <li><button className="dropdown-item" onClick={logout}>Logout</button></li>
                  </ul>
                </div>
              ) : (
                <>
                  {/* : onClick opens React state modal, no Bootstrap JS needed */}
                  <button className="btn btn-sm btn-outline-secondary" onClick={() => setShowLogin(true)}>Login</button>
                  <button className="btn btn-sm btn-dark" onClick={() => setShowReg(true)}>Register</button>
                </>
              )}
              <button className="btn btn-dark btn-sm position-relative" onClick={() => setCartOpen(true)}>
                🛒{cart.length > 0 &&
                  <span className="position-absolute top-0 start-100 translate-middle badge bg-danger rounded-pill">
                    {cart.reduce((s,i) => s+i.qty, 0)}
                  </span>}
              </button>
            </div>
          </div>
        </nav>

        {/* Hero */}
        <div className="container-fluid py-5 mt-5" style={{background:`linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.5)), url(${BG}) center/cover`, minHeight:530}}>
          <div className="container text-white text-center">
            <h1 className="display-5 fw-bold">Shop reliable products</h1>
            <p className="lead">Electronics, fashion, home goods – fast local cart experience</p>
          </div>
        </div>

        {/* Toolbar */}
        <div className="container my-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
            <span className="text-muted small">Showing {paginated.length} of {filtered.length} products</span>
            <select className="form-select w-auto" value={sort} onChange={e => setSort(e.target.value)}>
              <option value="default">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        <div className="container">
          <div className="row g-3">
            {paginated.map(p => (
              <div key={p.id} className="col-6 col-md-4 col-lg-3">
                <div className="card h-100 shadow-sm border-0">
                  <img src={p.image} className="card-img-top" style={{height:160, objectFit:"cover"}}
                    alt={p.name} onError={e => e.target.src="https://via.placeholder.com/300"} />
                  <div className="card-body p-2">
                    <span className="badge bg-light text-dark mb-1">{p.category}</span>
                    <h6 className="fw-bold mb-1">{p.name}</h6>
                    <p className="text-muted small mb-2">{p.description?.slice(0,50)}...</p>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="fw-bold">${p.price.toFixed(2)}</span>
                      <button className="btn btn-dark btn-sm" onClick={() => addToCart(p)}>Add</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <nav className="mt-4 d-flex justify-content-center">
              <ul className="pagination pagination-sm">
                <li className={`page-item ${page===1 && "disabled"}`}>
                  <button className="page-link" onClick={() => setPage(p => p-1)}>Prev</button>
                </li>
                {[...Array(totalPages)].map((_,i) => (
                  <li key={i} className={`page-item ${page===i+1 && "active"}`}>
                    <button className="page-link" onClick={() => setPage(i+1)}>{i+1}</button>
                  </li>
                ))}
                <li className={`page-item ${page===totalPages && "disabled"}`}>
                  <button className="page-link" onClick={() => setPage(p => p+1)}>Next</button>
                </li>
              </ul>
            </nav>
          )}
        </div>

        {/* Cart Drawer */}
        {cartOpen && (
          <div className="position-fixed top-0 end-0 bottom-0 bg-white shadow-lg p-3" style={{width:360, zIndex:1050, overflowY:"auto"}}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5>Cart ({cart.reduce((s,i) => s+i.qty, 0)})</h5>
              <button className="btn-close" onClick={() => setCartOpen(false)}></button>
            </div>
            {cart.length === 0 ? <p className="text-muted">Empty</p> : cart.map(i => (
              <div key={i.id} className="d-flex gap-2 border-bottom pb-2 mb-2">
                <img src={i.image} style={{width:50, height:50, objectFit:"cover"}} alt={i.name} />
                <div className="flex-grow-1">
                  <div className="fw-bold small">{i.name}</div>
                  <div>${i.price.toFixed(2)}</div>
                  <div className="d-flex gap-2 mt-1">
                    <button className="btn btn-sm btn-outline-secondary" onClick={() => qty(i.id,-1)}>-</button>
                    <span>{i.qty}</span>
                    <button className="btn btn-sm btn-outline-secondary" onClick={() => qty(i.id,1)}>+</button>
                    <button className="btn btn-sm btn-danger" onClick={() => remove(i.id)}>×</button>
                  </div>
                </div>
                <div className="fw-bold">${(i.price*i.qty).toFixed(2)}</div>
              </div>
            ))}
            {cart.length > 0 && (
              <div className="mt-3">
                <div className="d-flex justify-content-between fw-bold">
                  <span>Total</span>
                  <span>${cart.reduce((s,i) => s+i.price*i.qty, 0).toFixed(2)}</span>
                </div>
                <button className="btn btn-danger w-100 mt-2" onClick={clear}>Clear Cart</button>
                <button className="btn btn-dark w-100 mt-2" onClick={() => { showToast("Demo checkout"); setCartOpen(false); }}>Checkout</button>
              </div>
            )}
          </div>
        )}

        {/*  Login Modal — React-controlled, uses controlled inputs */}
        {showLogin && (
          <div className="modal show d-block" style={{background:"rgba(0,0,0,0.5)", zIndex:1055}}>
            <div className="modal-dialog">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Login</h5>
                  <button className="btn-close" onClick={() => setShowLogin(false)}></button>
                </div>
                <div className="modal-body">
                  <input
                    className="form-control mb-2"
                    placeholder="Email"
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                  />
                  <input
                    type="password"
                    className="form-control mb-2"
                    placeholder="Password"
                    value={loginPw}
                    onChange={e => setLoginPw(e.target.value)}
                  />
                  <button className="btn btn-dark w-100" onClick={() => {
                    login(loginEmail, loginPw);
                    setShowLogin(false);
                    setLoginEmail("");
                    setLoginPw("");
                  }}>Login</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Register Modal — React-controlled, uses controlled inputs */}
        {showReg && (
          <div className="modal show d-block" style={{background:"rgba(0,0,0,0.5)", zIndex:1055}}>
            <div className="modal-dialog">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Register</h5>
                  <button className="btn-close" onClick={() => setShowReg(false)}></button>
                </div>
                <div className="modal-body">
                  <input
                    className="form-control mb-2"
                    placeholder="Full name"
                    value={regName}
                    onChange={e => setRegName(e.target.value)}
                  />
                  <input
                    className="form-control mb-2"
                    placeholder="Email"
                    value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                  />
                  <input
                    type="password"
                    className="form-control mb-2"
                    placeholder="Password (min 8)"
                    value={regPw}
                    onChange={e => setRegPw(e.target.value)}
                  />
                  <input
                    type="password"
                    className="form-control mb-2"
                    placeholder="Confirm"
                    value={regCp}
                    onChange={e => setRegCp(e.target.value)}
                  />
                  <button className="btn btn-dark w-100" onClick={() => {
                    register(regName, regEmail, regPw, regCp);
                    setShowReg(false);
                    setRegName(""); setRegEmail("");
                    setRegPw(""); setRegCp("");
                  }}>Register</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Toast */}
        {toast && <div className="position-fixed bottom-0 end-0 m-3 alert alert-success shadow" style={{zIndex:2000}}>{toast}</div>}
      </div>
    </>
  );
}
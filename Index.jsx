import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Home() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch(
      "https://cdn.jsdelivr.net/gh/adarshahelvar/NovaCart/products.json"
    )
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <>
    {/* Navbar */}
      <nav className="navbar navbar-expand-lg bg-white shadow-sm py-3">
        <div className="container">
          <a href="/" className="navbar-brand fw-bold fs-4">
            NovaCart
          </a>

          <div className="collapse navbar-collapse">
            <ul className="navbar-nav ms-4">
              <li className="nav-item">
                <a href="/" className="nav-link active">
                  Shop
                </a>
              </li>
              <li className="nav-item">
                <a href="/" className="nav-link">
                  About
                </a>
              </li>
            </ul>

            <div className="ms-auto d-flex align-items-center gap-2">
              <input
                type="text"
                className="form-control"
                placeholder="Search"
                style={{ width: "180px" }}
              />

              <select className="form-select">
                <option>All Categories</option>
                <option>Beauty</option>
                <option>Electronics</option>
                 <option>Fashion</option>
                  <option>Home</option>
                   <option>Outdoor</option>
                   <option>Sports</option>
              </select>

              <button className="btn btn-outline-dark">
                <li className="nav-item">
          <Link to="/Login" class="nav-link">Login</Link>
        </li>
              </button>
              <button className="btn btn-dark">
               <li class="nav-item">
          <Link to="/Register" class="nav-link">Register</Link>
        </li> 
              </button>

              <button className="btn btn-dark position-relative">
                🛒
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                  0
                </span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-overlay">
          <div className="container h-100">
            <div className="row align-items-center h-100">
              <div className="col-lg-7 text-white">
                <p className="text-success fw-bold">
                  NEW COLLECTION
                </p>

                <h1 className="display-4 fw-bold">
                  Shop reliable products for everyday work and life.
                </h1>

                <p className="lead">
                  Curated electronics, fashion, home goods,
                  and accessories with a fast local cart
                  experience.
                </p>
              </div>

              <div className="col-lg-5">
                <div className="stats-box">
                  <div>
                    <h2>50</h2>
                    <p>Products</p>
                  </div>

                  <div>
                    <h2>5</h2>
                    <p>Pages</p>
                  </div>

                  <div>
                    <h2>24h</h2>
                    <p>Dispatch</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="container py-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold">Products</h2>
            <p>Showing 1-10 of 50 products</p>
          </div>

          <select className="form-select w-25">
            <option>Featured</option>
          </select>
        </div>

        <div className="row">
          {products.map((item) => (
            <div className="col-lg-3 col-md-6 mb-4" key={item.id}>
              <div className="card h-100 shadow-sm border-0">
                <img
                  src={item.image}
                  className="card-img-top"
                  alt={item.name}
                />

                <div className="card-body">
                  <span className="badge bg-info text-dark mb-2">
                    Electronics
                  </span>

                  <span className="float-end text-warning">
                    ★ ★  {item.rating}
                  </span>

                  <h6 className="fw-bold mt-2">
                    {item.name}
                  </h6>

                  <p className="text-muted small">
                    Premium quality electronic product.
                  </p>

                  <div className="d-flex justify-content-between align-items-center">
                    <h5 className="fw-bold">
                      {item.price}
                    </h5>

                    <button className="btn btn-dark btn-sm">
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="d-flex justify-content-center mt-4">
          <ul className="pagination">
            <li className="page-item">
              <button className="page-link">Previous</button>
            </li>

            <li className="page-item active">
              <button className="page-link">1</button>
            </li>

            <li className="page-item">
              <button className="page-link">2</button>
            </li>

            <li className="page-item">
              <button className="page-link">3</button>
            </li>
            <li className="page-item">
              <button className="page-link">4</button>
            </li>
            <li className="page-item">
              <button className="page-link">5</button>
            </li>

            <li className="page-item">
              <button className="page-link">Next</button>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
export default Home;
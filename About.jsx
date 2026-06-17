import React from "react";

function About() {
  return (
    <div className="container py-5">
      <div className="row align-items-center">
        <div className="col-lg-6">
          <img
            src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d"
            alt="About NovaCart"
            className="img-fluid rounded shadow"
          />
        </div>

        <div className="col-lg-6">
          <h1 className="fw-bold mb-4">
            About NovaCart
          </h1>

          <p className="lead">
            NovaCart is a modern online shopping platform
            designed to provide quality products at
            affordable prices.
          </p>

          <p>
            We offer electronics, fashion, home products,
            sports accessories, and much more. Our mission
            is to deliver a simple, secure, and enjoyable
            shopping experience.
          </p>

          <div className="row mt-4">
            <div className="col-4 text-center">
              <h2 className="fw-bold text-primary">50+</h2>
              <p>Products</p>
            </div>

            <div className="col-4 text-center">
              <h2 className="fw-bold text-success">100+</h2>
              <p>Customers</p>
            </div>

            <div className="col-4 text-center">
              <h2 className="fw-bold text-danger">24/7</h2>
              <p>Support</p>
            </div>
          </div>

          <button className="btn btn-dark mt-3">
            Explore Products
          </button>
        </div>
      </div>
    </div>
  );
}

export default About;
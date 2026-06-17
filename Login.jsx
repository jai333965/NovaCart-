import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",password: "",});

  const handleChange = (e) => {
    setFormData({...formData,[e.target.name]: e.target.value,});
  };
  const handleSubmit = (e) => {
    e.preventDefault();

    const user = JSON.parse(
      localStorage.getItem("user"));

    if (!user) {
      alert("No registered user found!");
      return;
    }

    if (
      user.email === formData.email &&
      user.password === formData.password
    ) {
      localStorage.setItem("isLoggedIn","true");
      alert("Login Successful!");
      
      navigate("/");
    } else {
      alert("Invalid Email or Password");
    }
  };

  return (
    
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="card shadow border-0">
            <div className="card-body p-4">
              <h2 className="text-center mb-4">
                Login
              </h2>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Email</label>

                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    placeholder="Enter Email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label"> Password</label>

                  <input
                    type="password"
                    name="password"
                    className="form-control"
                    placeholder="Enter Password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-dark w-100">Login </button>
              </form>
              <p className="text-center mt-3">Don't have an account?
                <a href="/register"className="ms-2 text-decoration-none">Register</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default Login;
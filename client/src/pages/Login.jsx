import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Input from "../components/common/Input.jsx";
import PasswordInput from "../components/common/PasswordInput.jsx";
import Button from "../components/common/Button.jsx";
import BrandLockup from "../components/common/BrandLockup.jsx";
import illustration from "../assets/images/storewise-login-illustration.webp";
import mobileBackground from "../assets/images/storewise-login-mobile-background.webp";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="auth-page"
      style={{ "--auth-mobile-background": `url("${mobileBackground}")` }}
    >
      <section className="auth-story">
        <Link to="/" aria-label="StoreWise home">
          <BrandLockup slogan />
        </Link>
        <div className="auth-story-copy">
          <p className="section-label">Your stock and sales, in one place</p>
          <h1 className="auth-story-title">
            Keep track of what comes in and what sells.
          </h1>
          <p className="auth-story-text">
            Purchases update your stock. Sales keep your records current.
          </p>
        </div>
        <img
          src={illustration}
          alt="A small-business owner recording inventory beside her shop stock"
          className="auth-illustration"
        />
      </section>

      <section className="auth-form-side" style={{ alignItems: "center" }}>
        <div className="auth-card">
          <div className="auth-mobile-brand">
            <Link to="/" aria-label="StoreWise home">
              <BrandLockup compact />
            </Link>
          </div>
          <h2 className="auth-heading">Welcome back</h2>
          <p className="auth-intro">Log in to manage your stock and sales.</p>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form-fields">
            <Input
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              required
            />
            <PasswordInput
              label="Password"
              name="password"
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              required
            />
            <Button
              type="submit"
              disabled={submitting}
              className="mt-1 w-full py-2.5"
            >
              {submitting ? "Logging in..." : "Log in"}
            </Button>
          </form>

          <p className="auth-switch">
            Don&apos;t have an account? <Link to="/register">Create one</Link>
          </p>
        </div>
      </section>
    </div>
  );
};

export default Login;

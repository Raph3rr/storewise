import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Input from "../components/common/Input.jsx";
import PasswordInput from "../components/common/PasswordInput.jsx";
import Button from "../components/common/Button.jsx";
import BrandLockup from "../components/common/BrandLockup.jsx";
import illustration from "../assets/images/storewise-signup-illustration.webp";
import mobileBackground from "../assets/images/storewise-signup-mobile-background.webp";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setSubmitting(true);
    try {
      await register(form);
      navigate("/onboarding");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page" style={{ "--auth-mobile-background": `url("${mobileBackground}")` }}>
      <section className="auth-story">
        <Link to="/" aria-label="StoreWise home"><BrandLockup slogan /></Link>
        <div className="auth-story-copy">
          <p className="section-label">A straightforward way to track stock</p>
          <h1 className="auth-story-title">Know what comes in. Know what sells.</h1>
          <p className="auth-story-text">Record purchases, keep products up to date and follow each sale.</p>
        </div>
        <img src={illustration} alt="Small-business products being packed and recorded" className="auth-illustration" />
      </section>

      <section className="auth-form-side">
        <div className="auth-card">
          <div className="auth-mobile-brand"><Link to="/" aria-label="StoreWise home"><BrandLockup compact /></Link></div>
          <h2 className="auth-heading">Create your account</h2>

          {error && <div role="alert" className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">{error}</div>}
          <form onSubmit={handleSubmit} className="auth-form-fields mt-4">
            <Input label="Full name" name="name" autoComplete="name" value={form.name} onChange={handleChange} required />
            <Input label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} required />
            <Input label="Phone (optional)" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={handleChange} />
            <PasswordInput label="Password" name="password" autoComplete="new-password" value={form.password} onChange={handleChange} required minLength={6} />
            <PasswordInput label="Confirm password" name="confirmPassword" autoComplete="new-password" value={form.confirmPassword} onChange={handleChange} required minLength={6} />
            <Button type="submit" disabled={submitting} className="mt-1 w-full py-2.5">{submitting ? "Creating account..." : "Create account"}</Button>
          </form>
          <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
        </div>
      </section>
    </div>
  );
};

export default Register;

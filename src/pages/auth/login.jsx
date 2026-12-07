import usePageTitle from "../../layout/usePageTitle.js";
import { apiErrorResponse } from "../../apiClient";
import { signIn as signInAccount } from "./authApi";
import { setSession } from "./session";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import SalonIcon from "../../components/SalonIcon.jsx";
import salonInterior from "../../assets/images/salon-interior.jpg";
import salonOsWordmark from "../../assets/images/salonos-wordmark.png";

export default function LoginPage() {
  usePageTitle("Sign in");
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState("");
  const [pending, setPending] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  async function signIn(event) {
    event.preventDefault();
    const credentials = Object.fromEntries(new FormData(event.currentTarget));
    setFeedback("");
    setPending(true);

    try {
      const session = await signInAccount(credentials);
      setSession(session);
      navigate(session.role === "super_admin" ? "/super-admin/platform-dashboard" : "/dashboard", { replace: true });
    } catch (error) {
      const response = apiErrorResponse(error)?.data;
      setFeedback(response?.errors?.username?.[0] ?? response?.message ?? "Could not reach the salon server. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <section className="login-panel" aria-labelledby="login-title">
        <div className="login-form-wrap">
          <div className="login-form-brand">
            <img src={salonOsWordmark} alt="SalonOS" />
          </div>
          <h1 className="login-title" id="login-title">Welcome Back</h1>
          <p className="login-description">Sign in to your SalonOS account.</p>
          <form onSubmit={signIn}>
            {feedback && <div role="alert" className="alert alert-danger">{feedback}</div>}
            <div className="login-field floating-field">
              <label className="form-label login-field-label" htmlFor="username"><SalonIcon name="users" size={17} />Username or email</label>
              <input className="form-control login-input" id="username" name="username" type="text" placeholder=" "
                autoComplete="username" required />
            </div>
            <div className="login-field login-password-field floating-field">
              <label className="form-label login-field-label" htmlFor="password"><SalonIcon name="lock" size={17} />Password</label>
              <div className="login-password-wrap">
                <input className="form-control login-input" id="password" name="password" type={passwordVisible ? "text" : "password"}
                  placeholder=" " autoComplete="current-password" required />
                <button className="login-password-toggle" type="button" aria-label={passwordVisible ? "Hide password" : "Show password"}
                  aria-pressed={passwordVisible} onClick={() => setPasswordVisible((visible) => !visible)}>
                  <SalonIcon name={passwordVisible ? "eyeOff" : "eye"} size={22} />
                </button>
              </div>
            </div>
            <div className="form-check login-remember">
              <input className="form-check-input" id="remember" name="remember" type="checkbox" value="1" />
              <label className="form-check-label" htmlFor="remember">Remember me</label>
            </div>
            <button className="btn btn-primary login-submit" type="submit" disabled={pending}>
              {pending ? "Signing in..." : "Sign in"}
            </button>
          </form>
          <p className="login-footnote"><SalonIcon name="lock" size={15} />Secure sign-in for your salon workspace</p>
        </div>
      </section>
      <aside className="login-brand-panel" aria-label="SalonOS salon management">
        <img className="login-salon-photo" src={salonInterior} alt="Salon interior with styling chairs" />
        <div className="login-brand-content">
          <div className="login-brand-lockup">
            <div className="login-brand-mark">
              <img src={salonOsWordmark} alt="" />
            </div>
            <span className="login-brand-tagline">Salon management<br />software</span>
          </div>
          <div className="login-brand-copy">
            <p className="login-brand-eyebrow">Salon management, made simple</p>
            <h2>Manage your salon <span>effortlessly.</span></h2>
            <p>Bookings, clients, staff, services, inventory and more — all in one place.</p>
          </div>
          <ul className="login-feature-list" aria-label="SalonOS features">
            <li><span className="login-feature-icon"><SalonIcon name="calendar" size={19} /></span><span>Smart appointments</span></li>
            <li><span className="login-feature-icon"><SalonIcon name="users" size={19} /></span><span>Client management</span></li>
            <li><span className="login-feature-icon"><SalonIcon name="trendingUp" size={19} /></span><span>Sales &amp; reports</span></li>
            <li><span className="login-feature-icon"><SalonIcon name="layers" size={19} /></span><span>Inventory &amp; products</span></li>
          </ul>
        </div>
      </aside>
    </>
  );
}

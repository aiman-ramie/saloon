import React, { useState } from "react";
import { Eye, EyeOff, Scissors, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  function signIn(event) {
    event.preventDefault();
    setMessage("Welcome back. Opening your workspace...");
    window.setTimeout(() => navigate("/front-desk-and-customers/receptionist-dashboard"), 500);
  }

  return <main className="login-page">
    <section className="login-panel">
      <div className="brand login-brand"><span className="brand-mark"><Scissors size={25} /></span><span>Salon<span className="brand-accent">OS</span></span></div>
      <div className="login-form-wrap"><span className="panel-kicker">YOUR SALON WORKSPACE</span><h1>Welcome back</h1><p>Sign in to pick up where you left off.</p>
        <form className="login-form" onSubmit={signIn}>
          <label className="form-field"><span>Email address</span><input type="email" placeholder="you@salon.com" required /></label>
          <label className="form-field"><span>Password</span><span className="password-input"><input aria-label="Password" type={showPassword ? "text" : "password"} placeholder="Enter your password" required /><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
          <div className="login-extras"><label className="check-row"><input type="checkbox" /> Remember me</label><button type="button" className="text-button" onClick={() => setMessage("Contact your salon administrator to reset your password.")}>Forgot password?</button></div>
          <button className="button button-primary login-submit" type="submit">Sign in <span>→</span></button>
          {message && <div className="login-message" role="status">{message}</div>}
        </form>
      </div>
      <span className="login-copyright">© 2025 SalonOS · Salon management made simple</span>
    </section>
    <section className="login-art"><div className="art-glow" /><div className="art-content"><div className="art-icon"><Sparkles size={20} /></div><span className="panel-kicker">SALON MANAGEMENT, SIMPLIFIED</span><h2>Your salon,<br />beautifully in sync.</h2><p>Bookings, your team, inventory, and finances — all together in one calm, clear workspace.</p><div className="art-metrics"><span><strong>01</strong> One connected workspace</span><span><strong>02</strong> Made for your team</span></div></div><div className="art-footer"><span>BRANDISH SALON</span><span>LAHORE · PAKISTAN</span></div></section>
  </main>;
}

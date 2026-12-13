import { useState } from "react";
import { env } from "../config/env";
import {
  getStorageJSON,
  removeStorageItem,
  setStorageItem,
  setStorageJSON,
} from "../utils/storage";
import "./Login.css";

function Login({ onLogin, onExploreHome }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const handleLogin = (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !password) {
      setFeedback({
        type: "error",
        message: "Please enter both email and password.",
      });
      return;
    }

    const users = getStorageJSON("expenseIQ_users", {});

    if (!users[trimmedEmail]) {
      setFeedback({
        type: "error",
        message: "Account does not exist. Please click Sign Up first.",
      });
      return;
    }

    if (users[trimmedEmail].password !== password) {
      setFeedback({
        type: "error",
        message: "Incorrect password. Please try again.",
      });
      return;
    }

    setStorageItem("userEmail", trimmedEmail);

    if (remember) {
      setStorageItem("rememberMe", "true");
    } else {
      removeStorageItem("rememberMe");
    }

    setFeedback({ type: "", message: "" });
    onLogin(trimmedEmail);
  };

  const handleSignup = () => {
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !password) {
      setFeedback({
        type: "error",
        message: "Please enter an email and password to create an account.",
      });
      return;
    }

    if (password.length < 4) {
      setFeedback({
        type: "error",
        message: "Password should be at least 4 characters long.",
      });
      return;
    }

    const users = getStorageJSON("expenseIQ_users", {});

    if (users[trimmedEmail]) {
      setFeedback({
        type: "error",
        message: "Account already exists. Please sign in.",
      });
      return;
    }

    users[trimmedEmail] = { password };
    setStorageJSON("expenseIQ_users", users);

    setFeedback({
      type: "success",
      message: "Account created successfully! Click Sign In to enter with a fresh ₹0 ledger.",
    });
  };

  const handleForgotPassword = () => {
    setFeedback({
      type: "info",
      message:
        "Accounts are stored locally in your browser. Create a new email or clear site storage to reset.",
    });
  };

  return (
    <div className="login-page login-showcase-shell">
      <div className="login-showcase-grid">
        <section className="login-hero-panel">
          <div className="login-hero-badge shimmer-badge">
            🎮 {env.appName.toUpperCase()} · GAMIFIED FINANCE ARENA
          </div>

          <h1>
            Track Every Rupee.
            <span> Level Up Your Savings.</span>
          </h1>

          <p className="login-hero-copy">
            New players start at <strong>₹0</strong> with a clean slate. Every
            transaction saves automatically to your history—and returning users
            get instant history access plus smart daily help.
          </p>

          <div className="login-feature-cards">
            <div className="login-feature-item vfx-card">
              <span aria-hidden="true">⚡</span>
              <div>
                <strong>Zero-Start Fresh Ledger</strong>
                <small>New accounts begin at ₹0 income, expense &amp; savings.</small>
              </div>
            </div>

            <div className="login-feature-item vfx-card">
              <span aria-hidden="true">📜</span>
              <div>
                <strong>Smart Returning History</strong>
                <small>Past users see saved history first + Today&apos;s Help Hub.</small>
              </div>
            </div>

            <div className="login-feature-item vfx-card">
              <span aria-hidden="true">🏆</span>
              <div>
                <strong>XP, Ranks &amp; Summary Reports</strong>
                <small>Unlock badges, hit savings goals &amp; inspect analytics.</small>
              </div>
            </div>
          </div>

          {onExploreHome && (
            <button
              type="button"
              className="explore-overview-btn"
              onClick={onExploreHome}
            >
              View Product Overview →
            </button>
          )}
        </section>

        <div className="login-card holographic-card">
          <div className="login-logo">
            <div className="login-logo-orb" aria-hidden="true">
              {env.currencySymbol}
            </div>
            <span>{env.appName}</span>
          </div>

          <h2>Welcome Back</h2>

          <p className="login-subtitle">
            Sign in or create a new account to enter {env.appName}
          </p>

          {feedback.message && (
            <div
              className={`login-feedback ${feedback.type}`}
              role={feedback.type === "error" ? "alert" : "status"}
            >
              {feedback.message}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <div className="login-options">
              <label className="remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Remember me
              </label>

              <button type="button" onClick={handleForgotPassword}>
                Forgot password?
              </button>
            </div>

            <button className="signin-btn glow-btn" type="submit">
              Sign In
            </button>
          </form>

          <p className="signup-text">
            Don&apos;t have an account?{" "}
            <button type="button" onClick={handleSignup}>
              Sign Up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;

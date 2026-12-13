import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/useApp";
import { sound } from "../utils/sound";
import "./Home.css";

function Home() {
  const navigate = useNavigate();
  const { theme, toggleTheme, login } = useApp();
  const [activeTab, setActiveTab] = useState("overview");

  const handleQuickDemo = () => {
    sound.playLevelUp();
    login("demo@expenseiq.com");
    navigate("/dashboard");
  };

  return (
    <div className="home-page">
      {/* Background ambient mesh */}
      <div className="home-ambient-glow glow-1"></div>
      <div className="home-ambient-glow glow-2"></div>

      {/* Navigation */}
      <header className="home-header">
        <nav className="home-navbar">
          <Link to="/" className="home-logo">
            <div className="home-logo-icon">₹</div>
            <div className="home-logo-text">
              <span>ExpenseIQ</span>
              <span className="home-logo-tag">FINTECH SPA v2.5</span>
            </div>
          </Link>

          <div className="home-nav-actions">
            <button
              className="home-theme-btn"
              onClick={toggleTheme}
              title="Toggle theme"
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
            <Link to="/portfolio" className="home-demo-btn">
              🎓 Syllabus Hub
            </Link>
            <button className="home-demo-btn" onClick={handleQuickDemo}>
              ⚡ 1-Click Demo
            </button>
            <Link to="/login" className="home-login-btn">
              Sign In →
            </Link>
          </div>
        </nav>
      </header>

      {/* Main Hero */}
      <main className="home-hero">
        <div className="home-content">
          <div className="home-badge-container">
            <span className="home-badge">
              <span className="badge-sparkle">✦</span>
              25CSE0203 FRONT END ENGINEERING-II CAPSTONE
            </span>
          </div>

          <h1 className="home-headline">
            Take absolute control of your
            <span className="gradient-text"> finances in real time.</span>
          </h1>

          <p className="home-subhead">
            Multi-page SPA featuring Context API global state architecture, reusable form validation components,
            gamified financial command centers, and live REST API consumption.
          </p>

          <div className="home-cta-group">
            <Link to="/dashboard" className="get-started-btn">
              <span>Launch Command Core</span>
              <span className="btn-arrow">→</span>
            </Link>

            <button className="secondary-demo-btn" onClick={handleQuickDemo}>
              <span className="demo-icon">⚡</span>
              <span>Explore Live Demo</span>
            </button>
          </div>

          <div className="home-features-pills">
            <div className="pill-item">
              <span className="pill-check">✓</span>
              <span>React Router v7 SPA</span>
            </div>
            <div className="pill-item">
              <span className="pill-check">✓</span>
              <span>Context API Global State</span>
            </div>
            <div className="pill-item">
              <span className="pill-check">✓</span>
              <span>REST API Explorer</span>
            </div>
          </div>
        </div>

        {/* Interactive Live Preview Card */}
        <div className="home-preview-wrapper">
          <div className="preview-card-glass">
            {/* Glass Card Header */}
            <div className="preview-top">
              <div>
                <span className="preview-chip">NET WORTH SNAPSHOT</span>
                <h2>₹98,450.00</h2>
                <div className="preview-trend-positive">
                  <span>↗ +14.8%</span>
                  <small>vs previous month</small>
                </div>
              </div>
              <div className="preview-card-logo">
                <span className="card-chip-sim"></span>
                <span className="preview-currency-badge">₹ IQ</span>
              </div>
            </div>

            {/* In-out Stats */}
            <div className="preview-stats-grid">
              <div className="preview-stat-card income">
                <div className="stat-label-row">
                  <span className="stat-icon-bullet">↗</span>
                  <small>Monthly Inflow</small>
                </div>
                <strong>₹89,000</strong>
                <div className="mini-progress-bar">
                  <div className="bar-fill income-fill" style={{ width: "85%" }}></div>
                </div>
              </div>

              <div className="preview-stat-card expense">
                <div className="stat-label-row">
                  <span className="stat-icon-bullet">↘</span>
                  <small>Total Outflow</small>
                </div>
                <strong>₹24,350</strong>
                <div className="mini-progress-bar">
                  <div className="bar-fill expense-fill" style={{ width: "27%" }}></div>
                </div>
              </div>
            </div>

            {/* Interactive Tab Switcher in Preview */}
            <div className="preview-tabs">
              <button
                className={`preview-tab-btn ${activeTab === "overview" ? "active" : ""}`}
                onClick={() => setActiveTab("overview")}
              >
                Velocity Trend
              </button>
              <button
                className={`preview-tab-btn ${activeTab === "activity" ? "active" : ""}`}
                onClick={() => setActiveTab("activity")}
              >
                Live Streams
              </button>
            </div>

            {activeTab === "overview" ? (
              <div className="preview-chart-container">
                <div className="sparkline-bars">
                  <div className="spark-bar" style={{ height: "45%" }} title="Apr: ₹42k"></div>
                  <div className="spark-bar" style={{ height: "60%" }} title="May: ₹48k"></div>
                  <div className="spark-bar" style={{ height: "75%" }} title="Jun: ₹52k"></div>
                  <div className="spark-bar" style={{ height: "55%" }} title="Jul: ₹56k"></div>
                  <div className="spark-bar highlight" style={{ height: "92%" }} title="Aug: ₹62k"></div>
                  <div className="spark-bar active-pulse" style={{ height: "80%" }} title="Sep: Current"></div>
                </div>
                <div className="sparkline-legend">
                  <span>Apr</span>
                  <span>May</span>
                  <span>Jun</span>
                  <span>Jul</span>
                  <span>Aug</span>
                  <span className="active-month">Sep (Now)</span>
                </div>
              </div>
            ) : (
              <div className="preview-activity-mini">
                <div className="mini-tx-row">
                  <div className="mini-tx-left">
                    <span className="mini-tx-emoji">💻</span>
                    <div>
                      <strong>Client Retainer</strong>
                      <small>Income</small>
                    </div>
                  </div>
                  <span className="mini-tx-amt income">+₹65,000</span>
                </div>
                <div className="mini-tx-row">
                  <div className="mini-tx-left">
                    <span className="mini-tx-emoji">🍴</span>
                    <div>
                      <strong>Artisan Bistro</strong>
                      <small>Food & Dining</small>
                    </div>
                  </div>
                  <span className="mini-tx-amt expense">-₹1,850</span>
                </div>
              </div>
            )}

            <div className="preview-footer-row">
              <div className="security-tag">
                <span className="lock-dot">●</span>
                <span>Encrypted Local-First Data</span>
              </div>
              <span className="health-rating">94/100 Savings Index</span>
            </div>
          </div>
        </div>
      </main>

      {/* Feature Value Grid */}
      <section className="home-feature-grid-section">
        <div className="feature-grid-container">
          <div className="feature-card">
            <div className="feature-icon-box">⚡</div>
            <h3>Smart Transaction Engine</h3>
            <p>Add income and expenses with arcade counter presets, real-time balance recalculation, and spell rune tags.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-box">🎯</div>
            <h3>Citadel Guardrails</h3>
            <p>Set custom monthly thresholds per category with star ratings and over-budget triggers.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-box">🛒</div>
            <h3>Guild Armory Shop</h3>
            <p>Full-fledged shopping cart with discount promo codes, quantity adjusters, and checkout validation.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-box">📁</div>
            <h3>1-Click CSV Export</h3>
            <p>Export your full accounting chronicle with one click for presentation in Excel, Google Sheets, or tax audits.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;

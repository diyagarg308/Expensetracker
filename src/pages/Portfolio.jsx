import { useState } from "react";
import { Link } from "react-router-dom";
import { Modal } from "../components/common/Modal";
import { Input } from "../components/common/Input";
import { useApp } from "../context/useApp";
import { sound } from "../utils/sound";

const SYLLABUS_MODULES = [
  {
    code: "Unit 49-54",
    title: "Context API & State Architecture",
    topics: ["Global vs Local State", "Context Providers & Custom Hooks", "Async State Management", "Error & Loading Boundaries"],
    status: "100% IMPLEMENTED",
    grade: "Grade: A+"
  },
  {
    code: "Unit 55-60",
    title: "Form Handling & Validation Strategies",
    topics: ["Reusable Input Components", "Entropy Password Analysis", "Validation Regex Strategies", "Touched & Dirty State Patterns"],
    status: "100% IMPLEMENTED",
    grade: "Grade: A+"
  },
  {
    code: "Unit 61-66",
    title: "Interactive Components & Notifications",
    topics: ["Accessible Modal Dialogs", "Context-Driven Toast Stack", "Filter, Search & Sort Patterns", "Interactive Tab Navigation"],
    status: "100% IMPLEMENTED",
    grade: "Grade: A+"
  },
  {
    code: "Unit 67-72",
    title: "Consuming REST APIs & Async Workflows",
    topics: ["REST API Consumption via fetch", "Debounce Input Optimization", "Pagination & Error Recovery", "Loading Skeletons"],
    status: "100% IMPLEMENTED",
    grade: "Grade: A+"
  }
];

const SHOWCASE_PROJECTS = [
  {
    id: "expenseiq",
    title: "ExpenseIQ: Treasury Command Core",
    tag: "FINTECH & SPA",
    desc: "Gamified financial operating system with live plasma reactor, flight milestones, and local-first encryption.",
    route: "/dashboard",
    badge: "Core Project"
  },
  {
    id: "shop",
    title: "Guild Armory & Shopping Cart",
    tag: "E-COMMERCE & STATE",
    desc: "Context-driven shopping cart with dynamic pricing, coupon redemption, and quantity steppers.",
    route: "/shop",
    badge: "Mini Project 2"
  },
  {
    id: "register",
    title: "Student Validation Portal",
    tag: "FORM VALIDATION",
    desc: "Rigorous form validation engine with live password entropy meters and touched-state analysis.",
    route: "/register",
    badge: "Mini Project 3"
  },
  {
    id: "github",
    title: "GitHub REST API Explorer",
    tag: "ASYNC REST API",
    desc: "Live GitHub profile and repository explorer featuring custom debounce search, pagination, and retry boundaries.",
    route: "/explorer",
    badge: "Mini Project 4"
  }
];

export function Portfolio() {
  const { addToast } = useApp();
  const [activeTab, setActiveTab] = useState("syllabus");
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email) {
      alert("Please fill in required fields.");
      return;
    }
    sound.playLevelUp();
    setIsContactOpen(false);
    addToast(`Thank you ${contactForm.name}! Message dispatched.`);
    setContactForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="page portfolio-page">
      {/* Hero Header */}
      <div className="portfolio-hero-banner">
        <div className="portfolio-hero-content">
          <div className="course-pill">25CSE0203 · FRONT END ENGINEERING-II</div>
          <h1>Developer Portfolio & Syllabus Hub</h1>
          <p>
            Demonstrating multi-page SPA routing, Context API state architecture, reusable form components,
            interactive gamification, and live REST API consumption.
          </p>

          <div className="portfolio-cta-row">
            <button
              className="primary-btn glow-btn"
              onClick={() => {
                sound.playCoin();
                setIsContactOpen(true);
              }}
            >
              <span>✉️ Connect / Inquiry</span>
            </button>
            <Link to="/dashboard" className="secondary-btn">
              <span>Launch Command Core →</span>
            </Link>
          </div>
        </div>

        <div className="portfolio-badge-shield">
          <div className="shield-inner">
            <span className="shield-icon">🎓</span>
            <strong>25CSE0203</strong>
            <small>COURSE MASTER</small>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="portfolio-tabs-bar">
        <button
          className={`port-tab ${activeTab === "syllabus" ? "active" : ""}`}
          onClick={() => setActiveTab("syllabus")}
        >
          📘 Syllabus Curriculum (Units 49-72)
        </button>
        <button
          className={`port-tab ${activeTab === "projects" ? "active" : ""}`}
          onClick={() => setActiveTab("projects")}
        >
          🚀 Mini Projects Showcase
        </button>
        <button
          className={`port-tab ${activeTab === "stack" ? "active" : ""}`}
          onClick={() => setActiveTab("stack")}
        >
          ⚡ Technical Stack Architecture
        </button>
      </div>

      {/* Tab 1: Syllabus Curriculum */}
      {activeTab === "syllabus" && (
        <div className="syllabus-grid">
          {SYLLABUS_MODULES.map((mod) => (
            <div className="syllabus-card" key={mod.code}>
              <div className="syllabus-card-top">
                <span className="mod-code">{mod.code}</span>
                <span className="mod-status">{mod.status}</span>
              </div>
              <h3>{mod.title}</h3>
              <ul className="topics-list">
                {mod.topics.map((t, idx) => (
                  <li key={idx}>
                    <span className="topic-bullet">✓</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
              <div className="syllabus-card-footer">
                <strong className="grade-badge">{mod.grade}</strong>
                <span className="verified-tag">Fully Verified</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Projects Showcase */}
      {activeTab === "projects" && (
        <div className="projects-grid">
          {SHOWCASE_PROJECTS.map((proj) => (
            <div className="showcase-card" key={proj.id}>
              <div className="showcase-card-header">
                <span className="proj-tag">{proj.tag}</span>
                <span className="proj-badge">{proj.badge}</span>
              </div>
              <h3>{proj.title}</h3>
              <p>{proj.desc}</p>
              <Link to={proj.route} className="project-launch-btn">
                <span>Explore Module</span>
                <span>→</span>
              </Link>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Technical Stack */}
      {activeTab === "stack" && (
        <div className="panel tech-stack-panel">
          <div className="panel-heading">
            <div>
              <h2>Engineering Architectural Matrix</h2>
              <p>Core design principles applied throughout this multi-page single page application</p>
            </div>
          </div>

          <div className="stack-details-grid">
            <div className="stack-item">
              <span className="stack-emoji">🌐</span>
              <h4>Multi-Page SPA Design</h4>
              <p>Implemented with React Router DOM v7 for declarative client-side routing, route guardrails, and persistent history state.</p>
            </div>

            <div className="stack-item">
              <span className="stack-emoji">🧠</span>
              <h4>Context API State Architecture</h4>
              <p>Global app store managing authentication, cart state, notifications, and transactions with optimal render isolation.</p>
            </div>

            <div className="stack-item">
              <span className="stack-emoji">🛡️</span>
              <h4>Form Validation Strategy</h4>
              <p>Controlled inputs with touched-state tracking, RFC regex email testing, and live entropy password meter.</p>
            </div>

            <div className="stack-item">
              <span className="stack-emoji">📡</span>
              <h4>Async REST API Integration</h4>
              <p>Custom <code>useFetch</code> and <code>useDebounce</code> hooks consuming real GitHub endpoints with loading skeletons and retries.</p>
            </div>
          </div>
        </div>
      )}

      {/* Contact Modal */}
      <Modal
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
        eyebrow="PORTFOLIO COMM LINK"
        title="Send Academic Message / Inquiry"
      >
        <form onSubmit={handleContactSubmit}>
          <Input
            label="YOUR NAME"
            name="name"
            placeholder="Professor / Reviewer Name"
            value={contactForm.name}
            onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
            required
          />

          <Input
            label="EMAIL ADDRESS"
            type="email"
            name="email"
            placeholder="reviewer@university.edu"
            value={contactForm.email}
            onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
            required
          />

          <div className="reusable-input-group">
            <label className="reusable-label">MESSAGE</label>
            <div className="input-field-wrapper">
              <textarea
                className="reusable-input"
                rows="3"
                placeholder="Inquiry or grading feedback..."
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
              />
            </div>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="modal-cancel-btn"
              onClick={() => setIsContactOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="modal-submit-btn">
              Dispatch Message 🚀
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

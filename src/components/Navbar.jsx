import React from "react";
import { env } from "../config/env";
import { getStorageItem } from "../utils/storage";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "transactions", label: "Transactions" },
  { id: "history", label: "History" },
  { id: "summary", label: "Summary" },
  { id: "analytics", label: "Analytics" },
  { id: "budget", label: "Budgets" },
];

/**
 * Memoized top navigation bar with live XP pill, SFX toggle, and Theme toggle.
 */
const Navbar = React.memo(function Navbar({
  page,
  setPage,
  userEmail,
  onLogout,
  playerStats,
  theme = "arcade",
  onToggleTheme,
  sfxEnabled = true,
  onToggleSfx,
}) {
  const email = userEmail || getStorageItem("userEmail", "");
  const initial = email ? email.charAt(0).toUpperCase() : "U";

  return (
    <nav className="navbar" aria-label="Main navigation">
      <div className="brand">
        <div className="brand-icon" aria-hidden="true">
          {env.currencySymbol}
        </div>

        <div>
          <h2>{env.appName}</h2>
          <span>{env.appTagline}</span>
        </div>
      </div>

      <div className="nav-links">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={page === item.id ? "nav-link active" : "nav-link"}
            aria-current={page === item.id ? "page" : undefined}
            onClick={() => setPage(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="nav-user-actions">
        {playerStats && (
          <div className="nav-xp-pill" title={`${playerStats.rank} (${playerStats.xp} XP)`}>
            <span>{playerStats.rankIcon}</span>
            <strong>Lv {playerStats.level}</strong>
            <small>{playerStats.xp} XP</small>
          </div>
        )}

        {onToggleSfx && (
          <button
            type="button"
            className="hud-chip-btn"
            onClick={onToggleSfx}
            aria-label={sfxEnabled ? "Mute sound effects" : "Enable sound effects"}
            title={sfxEnabled ? "Sound FX: ON" : "Sound FX: OFF"}
          >
            {sfxEnabled ? "🔊" : "🔇"}
          </button>
        )}

        {onToggleTheme && (
          <button
            type="button"
            className="hud-chip-btn"
            onClick={onToggleTheme}
            aria-label="Toggle visual theme"
            title={theme === "arcade" ? "Switch to Classic Light" : "Switch to Arcade Dark"}
          >
            {theme === "arcade" ? "🎮" : "☀️"}
          </button>
        )}

        <div className="profile" title={email || "Guest User"}>
          {initial}
        </div>

        {onLogout && (
          <button type="button" className="logout-btn" onClick={onLogout}>
            Sign Out
          </button>
        )}
      </div>
    </nav>
  );
});

export default Navbar;

<<<<<<< HEAD
import { useState, useMemo } from "react";
import { normalizeCategory, getCategoryIcon } from "../utils/constants";
import { sound } from "../utils/sound";

const EPOCH_DATA = [
  { epoch: "Apr Epoch", income: 45000, expense: 22000, boss: "Defeated 🐉", rank: "⭐⭐⭐" },
  { epoch: "May Epoch", income: 52000, expense: 24000, boss: "Defeated 🐉", rank: "⭐⭐⭐" },
  { epoch: "Jun Epoch", income: 58000, expense: 28500, boss: "Defeated 🐉", rank: "⭐⭐" },
  { epoch: "Jul Epoch", income: 61000, expense: 25000, boss: "Defeated 🐉", rank: "⭐⭐⭐" },
  { epoch: "Aug Epoch", income: 68000, expense: 27800, boss: "Defeated 🐉", rank: "⭐⭐⭐" },
  { epoch: "Sep (Current)", income: 0, expense: 0, boss: "Active Raid ⚔️", rank: "⭐⭐⭐⭐" }
];

const FORTUNE_ROLLS = [
  { roll: 20, title: "NATURAL 20! CRITICAL BLESSING 🌟", desc: "A surprise financial windfall approaches. Compound interest velocity boosted by +20%!" },
  { roll: 18, title: "STEALTH SAVINGS TRIUMPH 🥷", desc: "You successfully bypassed a delivery app trap! You retained ₹450 in discretionary loot." },
  { roll: 16, title: "ARMOR FORTIFIED 🛡️", desc: "Your emergency reserve shield is holding steady against inflation waves." },
  { roll: 14, title: "TACTICAL FEAST PREPARED 🍴", desc: "Cooking at home tonight adds +150 XP and deflects ₹600 from dining outlays." },
  { roll: 11, title: "RESOURCES BALANCED ⚖️", desc: "Inflows and outflows are in equilibrium. Keep vigilance on recurring subscriptions." },
  { roll: 7, title: "MINOR AMBUSH DEFLECTED 🏹", desc: "A stray impulse buy attempted to breach your cart, but your discipline held strong!" }
];

function Dashboard({ transactions, setPage, onOpenQuickAdd }) {
  const [selectedEpochIndex, setSelectedEpochIndex] = useState(5);
  const [diceResult, setDiceResult] = useState(null);
  const [isRollingDice, setIsRollingDice] = useState(false);
  const [activeCrystal, setActiveCrystal] = useState(null);

  // Inflow, outflow, balance, savings rate
  const { income, expense, balance, savingsRate } = useMemo(() => {
    let inc = 0;
    let exp = 0;

    transactions.forEach(t => {
      const type = t.type?.toLowerCase();
      const val = Number(t.amount) || 0;
      if (type === "income") {
        inc += val;
      } else {
        exp += val;
      }
    });

    const bal = inc - exp;
    const rate = inc > 0 ? Math.round((bal / inc) * 100) : 0;

    return { income: inc, expense: exp, balance: bal, savingsRate: rate };
  }, [transactions]);

  // Category Energy Crystal breakdown (replaces boring pie/donut chart)
  const categoryCrystals = useMemo(() => {
    const map = {
      "Food & Dining": 0,
      "Transport": 0,
      "Shopping": 0,
      "Bills & Utilities": 0,
      "Entertainment": 0,
      "Other": 0
    };

    transactions.forEach(t => {
      if (t.type?.toLowerCase() === "expense") {
        const cat = normalizeCategory(t.category);
        map[cat] = (map[cat] || 0) + (Number(t.amount) || 0);
      }
    });

    const colors = {
      "Food & Dining": { primary: "#f59e0b", glow: "rgba(245, 158, 11, 0.4)", rune: "⚡" },
      "Transport": { primary: "#3b82f6", glow: "rgba(59, 130, 246, 0.4)", rune: "🚀" },
      "Shopping": { primary: "#ec4899", glow: "rgba(236, 72, 153, 0.4)", rune: "🛍️" },
      "Bills & Utilities": { primary: "#8b5cf6", glow: "rgba(139, 92, 246, 0.4)", rune: "🔮" },
      "Entertainment": { primary: "#06b6d4", glow: "rgba(6, 182, 212, 0.4)", rune: "🎭" },
      "Other": { primary: "#10b981", glow: "rgba(16, 185, 129, 0.4)", rune: "💎" }
    };

    return Object.keys(map).map(name => {
      const spent = map[name];
      const pct = expense > 0 ? Math.round((spent / expense) * 100) : 0;
      return {
        name,
        spent,
        pct,
        icon: getCategoryIcon(name),
        ...colors[name]
      };
    }).sort((a, b) => b.spent - a.spent);
  }, [transactions, expense]);

  // Dynamic Epoch timeline
  const epochs = useMemo(() => {
    const list = [...EPOCH_DATA];
    list[5] = {
      ...list[5],
      income: income || 72000,
      expense: expense || 24500
    };
    return list;
  }, [income, expense]);

  const selectedEpoch = epochs[selectedEpochIndex];

  // Roll Fortune Dice mini-game
  const handleRollDice = () => {
    sound.playDice();
    setIsRollingDice(true);
    setTimeout(() => {
      const pick = FORTUNE_ROLLS[Math.floor(Math.random() * FORTUNE_ROLLS.length)];
      setDiceResult(pick);
      setIsRollingDice(false);
      sound.playCoin();
    }, 500);
  };

  // Recent Transactions formatted as quest drops with rarity
  const recentQuests = useMemo(() => {
    return [...transactions]
      .sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.id - a.id))
      .slice(0, 5)
      .map(item => {
        const amt = Number(item.amount) || 0;
        let rarity = "COMMON";
        let rarityClass = "rarity-common";
        if (amt >= 20000) {
          rarity = "LEGENDARY";
          rarityClass = "rarity-legendary";
        } else if (amt >= 5000) {
          rarity = "EPIC";
          rarityClass = "rarity-epic";
        } else if (amt >= 1000) {
          rarity = "RARE";
          rarityClass = "rarity-rare";
        }
        return { ...item, rarity, rarityClass };
      });
  }, [transactions]);

  function money(val) {
    return "₹" + Number(val || 0).toLocaleString("en-IN");
  }

  // Core Reactor Fill Percentage
  const _reactorIntegrity = Math.max(10, Math.min(savingsRate + 50, 100));

  return (
    <div className="page dashboard-page game-mode-active">
      {/* Header HUD */}
      <div className="page-header game-header-bar">
        <div className="hud-title-zone">
          <div className="eyebrow game-eyebrow">
            <span className="game-star">⚡</span>
            FINANCIAL COMMAND CORE & HUD
          </div>
          <h1>Treasury Command Center</h1>
          <p>Monitor your liquid vault reactor, steer through epoch quest milestones, and harvest resources.</p>
        </div>

        <div className="hud-actions-zone">
          <button
            className={`dice-roll-btn ${isRollingDice ? "rolling" : ""}`}
            onClick={handleRollDice}
            disabled={isRollingDice}
            title="Roll d20 Fortune Dice"
          >
            <span className="dice-icon">🎲</span>
            <span>{isRollingDice ? "Rolling d20..." : "Roll Fortune Dice"}</span>
          </button>
          <button className="primary-btn glow-btn" onClick={onOpenQuickAdd}>
            <span className="plus-sign">+</span>
            <span>Forge Transaction</span>
          </button>
        </div>
      </div>

      {/* Dice Result Alert Banner */}
      {diceResult && (
        <div className="dice-result-banner" onClick={() => setDiceResult(null)}>
          <div className="dice-roll-badge">d20: {diceResult.roll}</div>
          <div className="dice-result-text">
            <strong>{diceResult.title}</strong>
            <p>{diceResult.desc}</p>
          </div>
          <button className="dice-dismiss-btn">✕</button>
        </div>
      )}

      {/* Hero Financial Reactor & Power HUD (Replaces generic cards) */}
      <div className="reactor-command-grid">
        {/* The Liquid Vault Reactor Core */}
        <div className="vault-reactor-card">
          <div className="reactor-header">
            <div className="reactor-badge">VAULT ENERGY CORE</div>
            <span className="reactor-status-pulse">OVERDRIVE ONLINE</span>
          </div>

          <div className="reactor-core-visual">
            <div className="plasma-orbit-ring ring-1"></div>
            <div className="plasma-orbit-ring ring-2"></div>
            <div className="core-central-orb">
              <span className="core-symbol">₹</span>
              <div className="core-glow-glow"></div>
            </div>
            <div className="reactor-live-readout">
              <small>NET LIQUID RESERVES</small>
              <h2>{money(balance)}</h2>
              <span className="reactor-efficiency-tag">
                ⚡ Core Power: {savingsRate}% Efficiency
              </span>
            </div>
          </div>

          <div className="reactor-conduits-row">
            <div className="conduit-item inflow">
              <span className="conduit-label">MANA INFLOW (+)</span>
              <strong>{money(income)}</strong>
              <div className="plasma-tube"><div className="plasma-fill-in" style={{ width: "88%" }}></div></div>
            </div>
            <div className="conduit-item outflow">
              <span className="conduit-label">THERMAL DRAIN (−)</span>
              <strong>{money(expense)}</strong>
              <div className="plasma-tube"><div className="plasma-fill-out" style={{ width: `${Math.min(savingsRate > 0 ? (expense / income) * 100 : 50, 100)}%` }}></div></div>
            </div>
          </div>
        </div>

        {/* Hero Perks & Quick Actions Panel */}
        <div className="command-perks-card">
          <div className="perks-header">
            <h3>Commander Quick Actions</h3>
            <span className="perk-count-pill">LVL ACTIVE</span>
          </div>

          <div className="hero-action-tiles">
            <div
              className="action-tile-btn harvest"
              onClick={() => {
                sound.playCoin();
                onOpenQuickAdd();
              }}
              role="button"
              tabIndex={0}
            >
              <div className="tile-icon-box">🪙</div>
              <div className="tile-text">
                <strong>Log Wealth Inflow</strong>
                <small>Record salary, contracts, or sales</small>
              </div>
              <span className="tile-arrow">→</span>
            </div>

            <div
              className="action-tile-btn armory"
              onClick={() => {
                sound.playHit();
                onOpenQuickAdd();
              }}
              role="button"
              tabIndex={0}
            >
              <div className="tile-icon-box">⚔️</div>
              <div className="tile-text">
                <strong>Log Discretionary Debit</strong>
                <small>Record gear, groceries, or dining</small>
              </div>
              <span className="tile-arrow">→</span>
            </div>

            <div
              className="action-tile-btn strategy"
              onClick={() => {
                sound.playPowerup();
                setPage("budget");
              }}
              role="button"
              tabIndex={0}
            >
              <div className="tile-icon-box">🛡️</div>
              <div className="tile-text">
                <strong>Fortress Guardrails</strong>
                <small>Inspect category shields & HP</small>
              </div>
              <span className="tile-arrow">→</span>
            </div>
          </div>
        </div>
      </div>

      {/* Six-Epoch Quest Milestone Map (REPLACES BORING BAR CHART!) */}
      <div className="panel epoch-map-panel">
        <div className="panel-heading">
          <div>
            <h2>Six-Epoch Flight Route: Cash Flow Journey</h2>
            <p>Click on any milestone checkpoint to inspect historical cash flow battles and rewards</p>
          </div>
          <span className="epoch-active-badge">
            Selected: {selectedEpoch.epoch}
          </span>
        </div>

        {/* Interactive Milestone Nodes */}
        <div className="epoch-nodes-track">
          <div className="flight-route-line"></div>
          {epochs.map((item, idx) => {
            const isSelected = selectedEpochIndex === idx;
            const isCurrent = idx === 5;
            return (
              <div
                key={item.epoch}
                className={`epoch-node-checkpoint ${isSelected ? "selected-node" : ""} ${isCurrent ? "current-node" : ""}`}
                onClick={() => {
                  setSelectedEpochIndex(idx);
                  sound.playCoin();
                }}
                role="button"
                tabIndex={0}
              >
                <div className="checkpoint-orb">
                  <span>{isCurrent ? "⚡" : "★"}</span>
                  {isCurrent && <div className="current-pulse-ring"></div>}
                </div>
                <span className="node-title">{item.epoch}</span>
                <span className="node-stars">{item.rank}</span>
              </div>
            );
          })}
        </div>

        {/* Selected Milestone Inspection Box */}
        <div className="epoch-inspection-card">
          <div className="inspection-left">
            <span className="insp-tag">EPOCH BRIEFING</span>
            <h3>{selectedEpoch.epoch} Financial Campaign</h3>
            <p>Raid Status: <strong>{selectedEpoch.boss}</strong></p>
          </div>

          <div className="inspection-stats-row">
            <div className="insp-stat">
              <small>Heal / Inflow (+)</small>
              <strong className="text-green">{money(selectedEpoch.income)}</strong>
            </div>
            <div className="insp-stat-div"></div>
            <div className="insp-stat">
              <small>Damage / Outflow (−)</small>
              <strong className="text-red">{money(selectedEpoch.expense)}</strong>
            </div>
            <div className="insp-stat-div"></div>
            <div className="insp-stat">
              <small>Net Retained Loot</small>
              <strong className="text-purple">{money(selectedEpoch.income - selectedEpoch.expense)}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Category Energy Crystals & Gem Grid (REPLACES BORING PIE/DONUT CHART!) */}
      <div className="panel crystals-grid-panel">
        <div className="panel-heading">
          <div>
            <h2>Category Energy Crystals & Loot Allocation</h2>
            <p>Interactive elemental gem grid showing power drain across all categories</p>
          </div>
          <span className="badge-count">6 Elemental Crystals</span>
        </div>

        <div className="crystals-interactive-grid">
          {categoryCrystals.map((crystal) => (
            <div
              key={crystal.name}
              className={`crystal-gem-card ${activeCrystal === crystal.name ? "active-crystal" : ""}`}
              onClick={() => {
                setActiveCrystal(crystal.name === activeCrystal ? null : crystal.name);
                sound.playPowerup();
              }}
              style={{ "--crystal-color": crystal.primary, "--crystal-glow": crystal.glow }}
              role="button"
              tabIndex={0}
            >
              <div className="crystal-top-bar">
                <div className="gem-icon-socket">
                  <span className="gem-emoji">{crystal.icon}</span>
                  <div className="gem-socket-glow"></div>
                </div>
                <span className="gem-pct-pill">{crystal.pct}% DRAIN</span>
              </div>

              <h4 className="crystal-name">{crystal.name}</h4>
              <div className="crystal-spent-line">
                <span className="gem-rune">{crystal.rune}</span>
                <strong>{money(crystal.spent)}</strong>
              </div>

              <div className="crystal-mana-bar">
                <div
                  className="crystal-mana-fill"
                  style={{ width: `${Math.min(crystal.pct, 100)}%`, background: crystal.primary }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quest Chronicles Ledger (Recent Transactions with Rarity Tiers!) */}
      <div className="panel quest-chronicles-panel">
        <div className="panel-heading">
          <div>
            <h2>Recent Quest Feats & Loot Ledger</h2>
            <p>Transactions ranked by rarity tiers based on wealth magnitude</p>
          </div>
          <button className="view-all-link-btn" onClick={() => setPage("transactions")}>
            <span>Access Full Quest Log</span>
            <span>→</span>
          </button>
        </div>

        <div className="quest-cards-feed">
          {recentQuests.length === 0 ? (
            <div className="no-activity-state">
              <span className="empty-sparkle">✦</span>
              <h4>No Quests Logged Yet</h4>
              <p>Forge your first transaction to ignite the battle log.</p>
              <button className="primary-btn" onClick={onOpenQuickAdd}>
                + Forge First Transaction
              </button>
            </div>
          ) : (
            recentQuests.map((quest) => {
              const isInc = quest.type?.toLowerCase() === "income";
              const icon = getCategoryIcon(quest.category);
              return (
                <div className={`quest-card-row ${quest.rarityClass}`} key={quest.id}>
                  <div className="quest-rarity-strip"></div>
                  <div className={`quest-icon-bubble ${isInc ? "bubble-income" : "bubble-expense"}`}>
                    <span>{icon}</span>
                  </div>

                  <div className="quest-content-block">
                    <div className="quest-title-line">
                      <strong>{quest.title}</strong>
                      <span className={`rarity-tag ${quest.rarityClass}`}>
                        {quest.rarity}
                      </span>
                    </div>
                    <div className="quest-subline">
                      <span>{quest.category}</span>
                      <span>•</span>
                      <span>{quest.date}</span>
                      {quest.note && (
                        <>
                          <span>•</span>
                          <span className="quest-note-italic">"{quest.note}"</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="quest-gold-amount">
                    <strong className={isInc ? "income-text" : "expense-text"}>
                      {isInc ? "+" : "−"} {money(quest.amount)}
                    </strong>
                    <span className="quest-cleared-tag">CONFIRMED FEAT</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
=======
import { useCallback, useMemo } from "react";
import { env } from "../config/env";
import { DEFAULT_BUDGETS } from "../utils/constants";
import {
  buildMonthlyTrend,
  calculateCategorySpending,
  calculateTotals,
  formatCurrency,
} from "../utils/finance";
import { calculatePlayerStats } from "../utils/gamification";
import PlayerQuestPanel from "./dashboard/PlayerQuestPanel";
import RecentTransactions from "./dashboard/RecentTransactions";
import SpendingCharts from "./dashboard/SpendingCharts";
import SummaryCard from "./dashboard/SummaryCard";

function Dashboard({
  transactions,
  budgets = DEFAULT_BUDGETS,
  setPage,
  onLoadDemo,
}) {
  // useMemo caches derived financial metrics so they only recompute
  // when `transactions` actually changes.
  const { income, expense, balance, savingsRate } = useMemo(
    () => calculateTotals(transactions),
    [transactions]
  );

  const categoryData = useMemo(
    () => calculateCategorySpending(transactions),
    [transactions]
  );

  const monthlyData = useMemo(
    () => buildMonthlyTrend(transactions),
    [transactions]
  );

  const recent = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => String(b.date).localeCompare(String(a.date)))
        .slice(0, 5),
    [transactions]
  );

  const playerStats = useMemo(
    () => calculatePlayerStats(transactions, budgets),
    [transactions, budgets]
  );

  // useCallback keeps a stable function reference across renders
  // so React.memo on RecentTransactions stays effective.
  const handleGoToTransactions = useCallback(() => {
    setPage("transactions");
  }, [setPage]);

  return (
    <div className="page dashboard-page">
      <div className="page-header">
        <div>
          <div className="eyebrow">COMMAND CENTER · PLAYER HUD</div>
          <h1>Your Financial Snapshot</h1>
          <p>
            Track cashflow, complete daily missions, and level up your savings rank.
          </p>
        </div>

        <div className="header-actions">
          {transactions.length === 0 && env.enableDemoData && onLoadDemo && (
            <button
              type="button"
              className="secondary-btn"
              onClick={onLoadDemo}
            >
              Load Sample Data
            </button>
          )}

          <button
            type="button"
            className="primary-btn glow-btn"
            onClick={handleGoToTransactions}
          >
            + Add Transaction
          </button>
        </div>
      </div>

      <PlayerQuestPanel stats={playerStats} />

      <div className="summary-grid">
        <SummaryCard
          variant="balance"
          icon={env.currencySymbol}
          title="Current Balance"
          value={formatCurrency(balance)}
          subtitle={balance >= 0 ? "Net positive balance" : "Spending exceeds income"}
        />

        <SummaryCard
          variant="income"
          icon="↗"
          title="Total Income"
          value={formatCurrency(income)}
          subtitle="Money received"
        />

        <SummaryCard
          variant="expense"
          icon="↘"
          title="Total Expense"
          value={formatCurrency(expense)}
          subtitle="Money spent"
        />

        <SummaryCard
          variant="savings"
          icon="%"
          title="Savings Rate"
          value={`${savingsRate}%`}
          subtitle={savingsRate >= 20 ? "Healthy savings!" : "Keep tracking!"}
        />
      </div>

      <SpendingCharts monthlyData={monthlyData} categoryData={categoryData} />

      <RecentTransactions
        transactions={recent}
        onViewAll={handleGoToTransactions}
      />
>>>>>>> origin/main
    </div>
  );
}

export default Dashboard;

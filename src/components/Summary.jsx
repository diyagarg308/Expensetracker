import { useMemo } from "react";
import { DEFAULT_BUDGETS } from "../utils/constants";
import {
  calculateCategorySpending,
  calculateTotals,
  formatCurrency,
  getCategorySpent,
} from "../utils/finance";
import { calculatePlayerStats } from "../utils/gamification";

function getSavingsGrade(savingsRate, hasTransactions) {
  if (!hasTransactions) return { grade: "—", label: "No entries yet" };
  if (savingsRate >= 40) return { grade: "A+", label: "Elite Saver" };
  if (savingsRate >= 25) return { grade: "A", label: "Strong Savings" };
  if (savingsRate >= 15) return { grade: "B", label: "Steady Progress" };
  if (savingsRate >= 0) return { grade: "C", label: "Room to Optimize" };
  return { grade: "D", label: "Spending > Income" };
}

/**
 * Summary Page:
 * Dedicated financial report showing net savings grade, interactive savings goal bar,
 * top category insights, and budget health summary.
 */
function Summary({
  transactions = [],
  budgets = DEFAULT_BUDGETS,
  savingsGoal = 10000,
  onSavingsGoalChange,
  setPage,
}) {
  const { income, expense, balance, savingsRate } = useMemo(
    () => calculateTotals(transactions),
    [transactions]
  );

  const playerStats = useMemo(
    () => calculatePlayerStats(transactions, budgets),
    [transactions, budgets]
  );

  const categorySpending = useMemo(
    () => calculateCategorySpending(transactions),
    [transactions]
  );

  const topCategory = useMemo(() => {
    if (categorySpending.length === 0) return null;
    return [...categorySpending].sort((a, b) => b.value - a.value)[0];
  }, [categorySpending]);

  const largestExpense = useMemo(() => {
    const expenses = transactions.filter(
      (t) => String(t.type).toLowerCase() === "expense"
    );
    if (expenses.length === 0) return null;
    return [...expenses].sort((a, b) => Number(b.amount) - Number(a.amount))[0];
  }, [transactions]);

  const largestIncome = useMemo(() => {
    const incomes = transactions.filter(
      (t) => String(t.type).toLowerCase() === "income"
    );
    if (incomes.length === 0) return null;
    return [...incomes].sort((a, b) => Number(b.amount) - Number(a.amount))[0];
  }, [transactions]);

  const budgetHealth = useMemo(() => {
    const keys = Object.keys(budgets);
    const withinLimit = keys.filter(
      (cat) => getCategorySpent(transactions, cat) <= (Number(budgets[cat]) || 0)
    ).length;
    return { withinLimit, total: keys.length };
  }, [budgets, transactions]);

  const goalProgress = useMemo(() => {
    if (savingsGoal <= 0) return 0;
    return Math.min(Math.max(Math.round((balance / savingsGoal) * 100), 0), 100);
  }, [balance, savingsGoal]);

  const gradeInfo = getSavingsGrade(savingsRate, transactions.length > 0);

  return (
    <div className="page summary-page">
      <div className="page-header">
        <div>
          <div className="eyebrow">FINANCIAL REPORT · SUMMARY</div>
          <h1>Executive Summary</h1>
          <p>
            Your complete financial health score, savings goal, and key highlights.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={() => setPage("history")}
          >
            View Full History
          </button>
          <button
            type="button"
            className="primary-btn glow-btn"
            onClick={() => setPage("transactions")}
          >
            + Add Entry
          </button>
        </div>
      </div>

      <div className="summary-grid">
        <div className="summary-card vfx-card balance">
          <div className="card-icon" aria-hidden="true">₹</div>
          <span>Net Savings</span>
          <h2 className="value-pop">{formatCurrency(balance)}</h2>
          <small>{transactions.length} total transactions</small>
        </div>

        <div className="summary-card vfx-card income">
          <div className="card-icon" aria-hidden="true">↗</div>
          <span>Total Income</span>
          <h2 className="value-pop">{formatCurrency(income)}</h2>
          <small>Cumulative inflow</small>
        </div>

        <div className="summary-card vfx-card expense">
          <div className="card-icon" aria-hidden="true">↘</div>
          <span>Total Expense</span>
          <h2 className="value-pop">{formatCurrency(expense)}</h2>
          <small>Cumulative outflow</small>
        </div>

        <div className="summary-card vfx-card savings">
          <div className="card-icon" aria-hidden="true">★</div>
          <span>Financial Grade</span>
          <h2 className="value-pop">{gradeInfo.grade}</h2>
          <small>{gradeInfo.label} ({savingsRate}% rate)</small>
        </div>
      </div>

      {/* Savings Goal Quest Bar */}
      <section className="panel goal-tracker-panel vfx-card">
        <div className="panel-heading">
          <div>
            <h2>Monthly Savings Goal</h2>
            <p>
              Set your target net savings and track progress in real time
            </p>
          </div>
          <span className="period-label">
            {goalProgress}% achieved
          </span>
        </div>

        <div className="goal-bar-row">
          <div className="large-progress">
            <div
              className="xp-bar-fill"
              style={{ width: `${goalProgress}%` }}
            />
          </div>
          <div className="goal-numbers">
            <span>
              Current Savings: <strong>{formatCurrency(Math.max(balance, 0))}</strong>
            </span>
            <span>
              Target: <strong>{formatCurrency(savingsGoal)}</strong>
            </span>
          </div>
        </div>

        {onSavingsGoalChange && (
          <div className="goal-input-row">
            <label htmlFor="savings-goal-input">Update Savings Target (₹)</label>
            <input
              id="savings-goal-input"
              type="number"
              min="0"
              value={savingsGoal}
              onChange={(e) => onSavingsGoalChange(e.target.value)}
            />
          </div>
        )}
      </section>

      {/* Key Highlights Grid */}
      <div className="summary-highlights-grid">
        <div className="panel vfx-card">
          <span className="quest-eyebrow">TOP SPEND CATEGORY</span>
          <h3>{topCategory ? topCategory.name : "No expenses yet"}</h3>
          <p className="highlight-value">
            {topCategory ? formatCurrency(topCategory.value) : "₹0"}
          </p>
        </div>

        <div className="panel vfx-card">
          <span className="quest-eyebrow">LARGEST EXPENSE</span>
          <h3>{largestExpense ? largestExpense.title : "None recorded"}</h3>
          <p className="highlight-value">
            {largestExpense ? formatCurrency(largestExpense.amount) : "₹0"}
          </p>
        </div>

        <div className="panel vfx-card">
          <span className="quest-eyebrow">LARGEST INCOME</span>
          <h3>{largestIncome ? largestIncome.title : "None recorded"}</h3>
          <p className="highlight-value">
            {largestIncome ? formatCurrency(largestIncome.amount) : "₹0"}
          </p>
        </div>

        <div className="panel vfx-card">
          <span className="quest-eyebrow">BUDGET &amp; QUEST HEALTH</span>
          <h3>
            {budgetHealth.withinLimit}/{budgetHealth.total} Categories Safe
          </h3>
          <p className="highlight-value">
            Lv {playerStats.level} · {playerStats.unlockedCount}/5 Badges
          </p>
        </div>
      </div>
    </div>
  );
}

export default Summary;

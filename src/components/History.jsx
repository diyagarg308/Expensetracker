import { useMemo, useState } from "react";
import {
  buildTransactionsCSV,
  calculateCategorySpending,
  calculateTotals,
  filterTransactions,
  formatCurrency,
  getCategorySpent,
} from "../utils/finance";
import { DEFAULT_BUDGETS } from "../utils/constants";

/**
 * History page:
 * 1) Shows the user's saved transaction history FIRST (chronological activity & totals).
 * 2) Shows an interactive "What do you need help with today?" assistant & quick actions.
 */
function History({
  transactions = [],
  budgets = DEFAULT_BUDGETS,
  setPage,
  onDeleteTransaction,
  isReturningUser = false,
  userEmail = "",
}) {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [helpTopic, setHelpTopic] = useState("overview");

  const { income, expense, balance, savingsRate } = useMemo(
    () => calculateTotals(transactions),
    [transactions]
  );

  const sortedHistory = useMemo(
    () =>
      [...transactions].sort((a, b) =>
        String(b.date).localeCompare(String(a.date))
      ),
    [transactions]
  );

  const filteredHistory = useMemo(
    () => filterTransactions(sortedHistory, filter, search),
    [sortedHistory, filter, search]
  );

  const categoryBreakdown = useMemo(
    () => calculateCategorySpending(transactions),
    [transactions]
  );

  const tightestBudget = useMemo(() => {
    const entries = Object.entries(budgets).map(([name, limit]) => {
      const spent = getCategorySpent(transactions, name);
      const ratio = limit > 0 ? (spent / limit) * 100 : 0;
      return { name, spent, limit, ratio };
    });
    entries.sort((a, b) => b.ratio - a.ratio);
    return entries[0] || null;
  }, [budgets, transactions]);

  const handleExportCSV = () => {
    const csv = buildTransactionsCSV(filteredHistory);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "expenseiq-history.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderHelpResponse = () => {
    if (helpTopic === "spending") {
      const top = [...categoryBreakdown].sort((a, b) => b.value - a.value)[0];
      return top
        ? `Your highest spending category is ${top.name} (${formatCurrency(top.value)}). You have ${transactions.length} saved entry(s) totaling ${formatCurrency(expense)} in expenses.`
        : "You have no expenses recorded yet. Add your first expense on the Transactions page to see spending insights.";
    }
    if (helpTopic === "savings") {
      if (income === 0) {
        return "Record your monthly income first so ExpenseIQ can calculate your live savings rate and goal progress.";
      }
      return savingsRate >= 20
        ? `Great job! Your current savings rate is ${savingsRate}% (${formatCurrency(balance)} saved out of ${formatCurrency(income)}).`
        : `Your savings rate is ${savingsRate}%. Try trimming non-essential expenses to reach the recommended 20%+ savings target.`;
    }
    if (helpTopic === "budget") {
      if (!tightestBudget || tightestBudget.spent === 0) {
        return "All category budgets are currently at ₹0 spent. Start adding expenses to monitor live budget limits.";
      }
      return `${tightestBudget.name} is at ${Math.round(tightestBudget.ratio)}% of its limit (${formatCurrency(tightestBudget.spent)} / ${formatCurrency(tightestBudget.limit)}).`;
    }
    return `You have ${transactions.length} saved transaction(s) with a net balance of ${formatCurrency(balance)}. Pick any quick action below to jump straight in!`;
  };

  return (
    <div className="page history-page">
      <div className="page-header">
        <div>
          <div className="eyebrow">
            {isReturningUser ? "WELCOME BACK · SAVED HISTORY" : "ACTIVITY LOG · HISTORY"}
          </div>
          <h1>
            {isReturningUser && userEmail
              ? `${userEmail.split("@")[0]}'s Transaction History`
              : "Transaction History"}
          </h1>
          <p>
            All amounts you add are automatically saved into your personal history.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={handleExportCSV}
            disabled={filteredHistory.length === 0}
          >
            ↓ Export History CSV
          </button>
          <button
            type="button"
            className="primary-btn glow-btn"
            onClick={() => setPage("transactions")}
          >
            + Add Transaction
          </button>
        </div>
      </div>

      {/* SECTION 1 (FIRST): SAVED HISTORY SNAPSHOT & LIST */}
      <div className="history-stats-row">
        <div className="analytics-stat vfx-card">
          <span>Saved Transactions</span>
          <strong className="value-pop">{transactions.length}</strong>
        </div>
        <div className="analytics-stat vfx-card">
          <span>Total Saved Balance</span>
          <strong className="value-pop">{formatCurrency(balance)}</strong>
        </div>
        <div className="analytics-stat vfx-card">
          <span>Total Income / Expense</span>
          <strong className="value-pop">
            {formatCurrency(income)} / {formatCurrency(expense)}
          </strong>
        </div>
      </div>

      <section className="panel history-list-panel" aria-label="Saved transaction history">
        <div className="panel-heading">
          <div>
            <h2>Your Saved History</h2>
            <p>Showing your recorded activity in chronological order</p>
          </div>
        </div>

        <div className="transaction-toolbar">
          <div className="filter-tabs">
            {["All", "Income", "Expense"].map((tab) => (
              <button
                key={tab}
                type="button"
                className={filter === tab ? "selected" : ""}
                onClick={() => setFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <input
            type="text"
            className="transaction-search"
            aria-label="Search saved history"
            placeholder="Search history by title or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {filteredHistory.length === 0 ? (
          <div className="empty-state">
            <div aria-hidden="true">📜</div>
            <h3>No history recorded yet</h3>
            <p>
              Your balance and savings start at ₹0. Add your first transaction to save it here.
            </p>
          </div>
        ) : (
          <div className="recent-list">
            {filteredHistory.map((item) => {
              const isIncome = String(item.type).toLowerCase() === "income";
              return (
                <div className="recent-item" key={item.id}>
                  <div
                    className={`transaction-icon ${isIncome ? "income" : "expense"}`}
                    aria-hidden="true"
                  >
                    {isIncome ? "↗" : "↘"}
                  </div>

                  <div className="recent-info">
                    <strong>{item.title}</strong>
                    <span>
                      {item.category} • {item.date}
                      {item.note ? ` • ${item.note}` : ""}
                    </span>
                  </div>

                  <strong
                    className={
                      isIncome ? "amount income-text" : "amount expense-text"
                    }
                  >
                    {isIncome ? "+" : "-"}
                    {formatCurrency(item.amount)}
                  </strong>

                  {onDeleteTransaction && (
                    <button
                      type="button"
                      className="history-delete-btn"
                      aria-label={`Delete ${item.title}`}
                      onClick={() => onDeleteTransaction(item.id)}
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 2: WHAT DO YOU NEED HELP WITH TODAY? */}
      <section className="help-hub-panel vfx-card" aria-label="Today's Help Assistant">
        <div className="help-hub-header">
          <div>
            <span className="quest-eyebrow">SMART ASSISTANT · RETURNING HUB</span>
            <h2>What do you need help with today?</h2>
            <p>
              Choose a quick prompt or jump directly to any ExpenseIQ tool.
            </p>
          </div>
        </div>

        <div className="help-prompt-chips">
          {[
            { id: "overview", label: "📋 Today's Overview" },
            { id: "spending", label: "🔍 Analyze My Spending" },
            { id: "savings", label: "💰 Check Savings Health" },
            { id: "budget", label: "🎯 Tightest Budget Check" },
          ].map((chip) => (
            <button
              key={chip.id}
              type="button"
              className={`help-chip ${helpTopic === chip.id ? "active" : ""}`}
              onClick={() => setHelpTopic(chip.id)}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div className="help-answer-box" role="status">
          <span aria-hidden="true">🤖</span>
          <p>{renderHelpResponse()}</p>
        </div>

        <div className="help-actions-grid">
          <button
            type="button"
            className="help-action-card"
            onClick={() => setPage("transactions")}
          >
            <strong>➕ Add Income / Expense</strong>
            <span>Record a new entry into your history</span>
          </button>

          <button
            type="button"
            className="help-action-card"
            onClick={() => setPage("summary")}
          >
            <strong>📊 Open Financial Summary</strong>
            <span>View savings grade, goals &amp; highlights</span>
          </button>

          <button
            type="button"
            className="help-action-card"
            onClick={() => setPage("budget")}
          >
            <strong>🎯 Review Monthly Budgets</strong>
            <span>Adjust limits &amp; prevent overspending</span>
          </button>

          <button
            type="button"
            className="help-action-card"
            onClick={() => setPage("analytics")}
          >
            <strong>📈 Explore Visual Analytics</strong>
            <span>Inspect 6-month charts &amp; category split</span>
          </button>
        </div>
      </section>
    </div>
  );
}

export default History;
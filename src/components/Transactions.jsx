import React, { useCallback, useMemo, useState } from "react";
import { env } from "../config/env";
import { DEFAULT_BUDGETS, EXPENSE_CATEGORIES } from "../utils/constants";
import {
  buildTransactionsCSV,
  calculateTotals,
  filterTransactions,
  formatCurrency,
  getCategorySpent,
} from "../utils/finance";
import "./Transactions.css";

function getTodayISO() {
  return new Date().toISOString().split("T")[0];
}

function Transactions({ transactions, setTransactions, budgets = DEFAULT_BUDGETS }) {
  const [type, setType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(getTodayISO);
  const [category, setCategory] = useState("Food");
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState("");

  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const { balance } = useMemo(
    () => calculateTotals(transactions),
    [transactions]
  );

  const budgetList = useMemo(
    () =>
      Object.entries(budgets).map(([name, limit]) => ({
        name,
        limit: Number(limit) || 0,
        spent: getCategorySpent(transactions, name),
      })),
    [budgets, transactions]
  );

  const currentCategorySpent = useMemo(
    () => getCategorySpent(transactions, category),
    [transactions, category]
  );

  const currentMonthPrefix = getTodayISO().slice(0, 7);

  const filteredTransactions = useMemo(
    () => filterTransactions(transactions, filter, search, currentMonthPrefix),
    [transactions, filter, search, currentMonthPrefix]
  );

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();

      if (!amount || Number(amount) <= 0) {
        setFormError("Amount must be greater than 0.");
        return;
      }

      const newTransaction = {
        id: Date.now(),
        title:
          note.trim() ||
          (type === "expense" ? `${category} Expense` : "Income Received"),
        category: type === "income" ? "Income" : category,
        date: date || getTodayISO(),
        amount: Number(amount),
        type,
        note: note.trim(),
      };

      setTransactions([newTransaction, ...transactions]);
      setAmount("");
      setNote("");
      setFormError("");
    },
    [amount, category, date, note, setTransactions, transactions, type]
  );

  const deleteTransaction = useCallback(
    (id) => {
      setTransactions(
        transactions.filter((transaction) => transaction.id !== id)
      );
    },
    [setTransactions, transactions]
  );

  const handleExportCSV = useCallback(() => {
    const csv = buildTransactionsCSV(filteredTransactions);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `expenseiq-transactions-${getTodayISO()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [filteredTransactions]);

  return (
    <div className="transactions-page">
      <div className="transactions-heading">
        <div>
          <span className="section-label">04 · TRANSACTIONS</span>
          <h1>Smart Transaction Entry</h1>
          <p>Add, validate and track your transactions in real time.</p>
        </div>
      </div>

      <section className="entry-section">
        <div className="entry-card">
          <div className="type-switch">
            <button
              className={type === "expense" ? "active" : ""}
              onClick={() => setType("expense")}
              type="button"
            >
              − Expense
            </button>

            <button
              className={type === "income" ? "active income-active" : ""}
              onClick={() => setType("income")}
              type="button"
            >
              + Income
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="tx-amount">
                  AMOUNT ({env.currencySymbol})
                </label>

                <input
                  id="tx-amount"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    if (formError) setFormError("");
                  }}
                />

                {(formError || (amount !== "" && Number(amount) <= 0)) && (
                  <span className="error-text" role="alert">
                    {formError || "Amount must be greater than 0"}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="tx-date">DATE</label>

                <input
                  id="tx-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
            </div>

            {type === "expense" && (
              <div className="form-group category-group">
                <label>CATEGORY</label>

                <div className="category-options">
                  {EXPENSE_CATEGORIES.map((item) => (
                    <button
                      type="button"
                      key={item}
                      className={
                        category === item
                          ? "category-btn selected"
                          : "category-btn"
                      }
                      onClick={() => setCategory(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="tx-note">NOTE / TITLE</label>

              <input
                id="tx-note"
                type="text"
                placeholder="Add a short note (optional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={() => {
                  setAmount("");
                  setNote("");
                  setFormError("");
                }}
              >
                Clear
              </button>

              <button type="submit" className="save-btn">
                Save Transaction
              </button>
            </div>
          </form>
        </div>

        <div className="preview-column">
          <div className="live-preview">
            <span className="preview-label">LIVE PREVIEW</span>

            <h2>
              {type === "expense" ? "−" : "+"} {env.currencySymbol}
              {amount ? Number(amount).toLocaleString("en-IN") : "0.00"}
            </h2>

            <p className="preview-text">
              Balance updates automatically once saved.
            </p>

            <div className="preview-row">
              <span>Current Balance</span>
              <strong>{formatCurrency(balance)}</strong>
            </div>

            <div className="preview-row">
              <span>Category</span>
              <strong>{type === "income" ? "Income" : category}</strong>
            </div>

            <div className="preview-row">
              <span>This Category</span>
              <strong>{formatCurrency(currentCategorySpent)}</strong>
            </div>
          </div>

          <div className="budget-status">
            <div className="card-title-row">
              <h3>Budget Status</h3>
              <span>LIVE</span>
            </div>

            {budgetList.map((budget) => {
              const percentage =
                budget.limit > 0
                  ? Math.min((budget.spent / budget.limit) * 100, 100)
                  : 0;

              return (
                <div className="budget-item" key={budget.name}>
                  <div className="budget-top">
                    <span>{budget.name}</span>
                    <span>
                      {formatCurrency(budget.spent)} /{" "}
                      {formatCurrency(budget.limit)}
                    </span>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  {budget.spent > budget.limit && (
                    <span className="over-budget">OVER BUDGET</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="all-transactions-section">
        <div className="section-top">
          <div>
            <span className="section-label">05 · ACTIVITY</span>
            <h2>All Transactions</h2>
          </div>

          <button
            type="button"
            className="export-btn"
            onClick={handleExportCSV}
            disabled={filteredTransactions.length === 0}
          >
            ↓ Export CSV
          </button>
        </div>

        <div className="filters">
          <div className="filter-buttons">
            {["All", "Income", "Expense", "This Month"].map((item) => (
              <button
                type="button"
                key={item}
                className={
                  filter === item ? "filter-btn active-filter" : "filter-btn"
                }
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <input
            className="search-input"
            type="text"
            aria-label="Search transactions"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="transactions-content">
          <div className="transaction-list-card">
            <div className="table-header">
              <span>TRANSACTION</span>
              <span>CATEGORY</span>
              <span>DATE</span>
              <span>AMOUNT</span>
              <span></span>
            </div>

            {filteredTransactions.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">{env.currencySymbol}</div>
                <h3>No transactions found</h3>
                <p>Try changing your filters or add a new transaction.</p>
              </div>
            ) : (
              filteredTransactions.map((transaction) => {
                const isIncome =
                  String(transaction.type).toLowerCase() === "income";
                return (
                  <div className="transaction-row" key={transaction.id}>
                    <div className="transaction-name">
                      <strong>{transaction.title}</strong>
                      <span>
                        {isIncome ? "Income received" : "Expense recorded"}
                      </span>
                    </div>

                    <div>
                      <span
                        className={`category-pill ${String(transaction.category)
                          .toLowerCase()
                          .replaceAll(" ", "-")
                          .replaceAll("&", "")}`}
                      >
                        {transaction.category}
                      </span>
                    </div>

                    <span className="date-text">
                      {new Date(transaction.date).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </span>

                    <strong
                      className={isIncome ? "amount income" : "amount expense"}
                    >
                      {isIncome ? "+" : "−"}
                      {formatCurrency(transaction.amount)}
                    </strong>

                    <button
                      type="button"
                      className="delete-btn"
                      aria-label={`Delete ${transaction.title}`}
                      onClick={() => deleteTransaction(transaction.id)}
                    >
                      ×
                    </button>
                  </div>
                );
              })
            )}
          </div>

          <div className="right-summary">
            <div className="category-budget-card">
              <h3>Category Budgets</h3>

              {budgetList.map((budget) => {
                const percentage =
                  budget.limit > 0
                    ? Math.min((budget.spent / budget.limit) * 100, 100)
                    : 0;

                return (
                  <div className="category-budget" key={budget.name}>
                    <div className="category-budget-head">
                      <strong>{budget.name}</strong>
                      <span>
                        {formatCurrency(budget.spent)} /{" "}
                        {formatCurrency(budget.limit)}
                      </span>
                    </div>

                    <div className="budget-bar">
                      <div style={{ width: `${percentage}%` }} />
                    </div>

                    {budget.spent > budget.limit && <small>OVER BUDGET</small>}
                  </div>
                );
              })}
            </div>

            <div className="filter-summary">
              <h3>Filter Summary</h3>

              <p>
                Showing <strong>{filteredTransactions.length}</strong> of{" "}
                <strong>{transactions.length}</strong> transactions
              </p>

              <p>
                Net balance:
                <strong className="summary-green">
                  {" "}
                  {formatCurrency(balance)}
                </strong>
              </p>

              <p>
                Active month:
                <strong> {currentMonthPrefix}</strong>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Transactions;
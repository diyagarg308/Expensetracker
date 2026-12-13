import { useCallback, useMemo } from "react";
import { CATEGORY_ICONS } from "../utils/constants";
import { formatCurrency, getCategorySpent } from "../utils/finance";

function Budget({ transactions, budgets, setBudgets }) {
  const categories = useMemo(() => Object.keys(budgets), [budgets]);

  const totalBudget = useMemo(
    () => categories.reduce((sum, category) => sum + (Number(budgets[category]) || 0), 0),
    [budgets, categories]
  );

  const totalSpent = useMemo(
    () =>
      categories.reduce(
        (sum, category) => sum + getCategorySpent(transactions, category),
        0
      ),
    [categories, transactions]
  );

  const updateBudget = useCallback(
    (category, value) => {
      const numeric = Math.max(0, Number(value) || 0);
      setBudgets({
        ...budgets,
        [category]: numeric,
      });
    },
    [budgets, setBudgets]
  );

  return (
    <div className="page budget-page">
      <div className="page-header">
        <div>
          <div className="eyebrow">PLANNING</div>
          <h1>Monthly Budgets</h1>
          <p>Set limits and keep your spending under control.</p>
        </div>
      </div>

      <div className="budget-summary">
        <div>
          <span>Categories</span>
          <strong>{categories.length}</strong>
        </div>

        <div>
          <span>Total Budget</span>
          <strong>{formatCurrency(totalBudget)}</strong>
        </div>

        <div>
          <span>Total Spent</span>
          <strong className="expense-text">{formatCurrency(totalSpent)}</strong>
        </div>
      </div>

      <div className="budget-grid">
        {categories.map((category) => {
          const amount = getCategorySpent(transactions, category);
          const limit = Number(budgets[category]) || 0;

          const percentage =
            limit > 0 ? Math.min((amount / limit) * 100, 100) : 0;

          const over = amount > limit;

          return (
            <div
              className={`budget-card-large ${over ? "budget-over" : ""}`}
              key={category}
            >
              <div className="budget-card-top">
                <div className="budget-category-icon" aria-hidden="true">
                  {CATEGORY_ICONS[category] || "📦"}
                </div>

                <div>
                  <h3>{category}</h3>
                  <p>{over ? "Over budget" : "On track"}</p>
                </div>
              </div>

              <div className="budget-numbers">
                <div>
                  <span>Spent</span>
                  <strong>{formatCurrency(amount)}</strong>
                </div>

                <div>
                  <span>Limit</span>
                  <strong>{formatCurrency(limit)}</strong>
                </div>
              </div>

              <div className="large-progress">
                <div
                  className={
                    over
                      ? "large-progress-fill over"
                      : percentage > 75
                      ? "large-progress-fill warning"
                      : "large-progress-fill"
                  }
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <div className="budget-percentage">
                <span>{Math.round(percentage)}% used</span>
                {over && <strong>⚠ Over budget</strong>}
              </div>

              <div className="budget-input">
                <label htmlFor={`budget-limit-${category}`}>Monthly limit</label>
                <input
                  id={`budget-limit-${category}`}
                  type="number"
                  min="0"
                  value={budgets[category]}
                  onChange={(e) => updateBudget(category, e.target.value)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Budget;

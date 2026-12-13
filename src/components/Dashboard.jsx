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
    </div>
  );
}

export default Dashboard;

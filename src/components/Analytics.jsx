import { useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  buildMonthlyTrend,
  calculateCategorySpending,
  calculateTotals,
  formatCurrency,
} from "../utils/finance";

function Analytics({ transactions }) {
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

  // Cumulative savings growth across the 6-month window
  const cumulativeSavingsData = useMemo(() => {
    return monthlyData.reduce((acc, entry) => {
      const prevTotal = acc.length > 0 ? acc[acc.length - 1].cumulative : 0;
      const net = entry.income - entry.expense;
      return [
        ...acc,
        {
          month: entry.month,
          net,
          cumulative: prevTotal + net,
        },
      ];
    }, []);
  }, [monthlyData]);

  // Chronological transaction pulse for line chart
  const pulseData = useMemo(() => {
    return [...transactions]
      .sort((a, b) => String(a.date).localeCompare(String(b.date)))
      .slice(-8)
      .map((tx) => ({
        label: tx.title.slice(0, 10),
        amount: Number(tx.amount) || 0,
      }));
  }, [transactions]);

  const expenseRatio = income > 0 ? Math.round((expense / income) * 100) : 0;
  const topCategory = useMemo(() => {
    if (categoryData.length === 0) return null;
    return [...categoryData].sort((a, b) => b.value - a.value)[0];
  }, [categoryData]);

  const darkTooltipStyle = {
    backgroundColor: "#0f172a",
    border: "1px solid rgba(245, 166, 35, 0.45)",
    borderRadius: "10px",
    color: "#f8fafc",
    fontSize: "12px",
  };

  return (
    <div className="page analytics-page">
      <div className="page-header">
        <div>
          <div className="eyebrow">DEEP INSIGHTS · ANALYTICS LAB</div>
          <h1>Analytics &amp; Cashflow Intelligence</h1>
          <p>
            Visualize spending velocity, cumulative savings growth, and category distribution.
          </p>
        </div>
      </div>

      <div className="analytics-stats analytics-stats-4">
        <div className="analytics-stat vfx-card">
          <span>Total Income</span>
          <strong className="income-text value-pop">{formatCurrency(income)}</strong>
        </div>

        <div className="analytics-stat vfx-card">
          <span>Total Expense</span>
          <strong className="expense-text value-pop">{formatCurrency(expense)}</strong>
        </div>

        <div className="analytics-stat vfx-card">
          <span>Net Savings</span>
          <strong className="value-pop">{formatCurrency(balance)}</strong>
        </div>

        <div className="analytics-stat vfx-card">
          <span>Burn / Savings Split</span>
          <strong className="value-pop">
            {expenseRatio}% / {savingsRate}%
          </strong>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="panel vfx-card">
          <div className="panel-heading">
            <div>
              <h2>Monthly Income vs Expense</h2>
              <p>Six-month cashflow comparison</p>
            </div>
            <span className="period-label">Bar Chart</span>
          </div>

          <div className="analytics-chart">
            <ResponsiveContainer
              width="100%"
              height="100%"
              initialDimension={{ width: 500, height: 340 }}
            >
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip contentStyle={darkTooltipStyle} />
                <Legend />
                <Bar dataKey="income" name="Income" fill="#20a36a" radius={[5, 5, 0, 0]} />
                <Bar dataKey="expense" name="Expense" fill="#ed6257" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel vfx-card">
          <div className="panel-heading">
            <div>
              <h2>Expense Distribution</h2>
              <p>
                {topCategory
                  ? `Top category: ${topCategory.name} (${formatCurrency(topCategory.value)})`
                  : "Where your money goes"}
              </p>
            </div>
            <span className="period-label">Donut Chart</span>
          </div>

          <div className="analytics-donut">
            {categoryData.length > 0 ? (
              <ResponsiveContainer
                width="100%"
                height="100%"
                initialDimension={{ width: 320, height: 260 }}
              >
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={70}
                    outerRadius={105}
                    paddingAngle={4}
                  >
                    {categoryData.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>

                  <Tooltip contentStyle={darkTooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="no-data">No expense data available yet.</p>
            )}
          </div>

          <div className="analytics-category-list">
            {categoryData.map((item) => {
              const share = expense > 0 ? Math.round((item.value / expense) * 100) : 0;
              return (
                <div className="analytics-category-bar-row" key={item.name}>
                  <div className="analytics-category">
                    <span>
                      {item.name} ({share}%)
                    </span>
                    <strong>{formatCurrency(item.value)}</strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${share}%`, background: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Additional Charts Row: Cumulative Savings Area Chart & Transaction Pulse Line Chart */}
      <div className="analytics-grid analytics-second-row">
        <div className="panel vfx-card">
          <div className="panel-heading">
            <div>
              <h2>Cumulative Net Savings Growth</h2>
              <p>Running net savings trajectory over 6 months</p>
            </div>
            <span className="period-label">Area Chart</span>
          </div>

          <div className="analytics-chart">
            <ResponsiveContainer
              width="100%"
              height="100%"
              initialDimension={{ width: 500, height: 320 }}
            >
              <AreaChart data={cumulativeSavingsData}>
                <defs>
                  <linearGradient id="savingsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#34d399" stopOpacity={0.65} />
                    <stop offset="95%" stopColor="#34d399" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip contentStyle={darkTooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="cumulative"
                  name="Cumulative Savings"
                  stroke="#34d399"
                  strokeWidth={2.5}
                  fill="url(#savingsGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel vfx-card">
          <div className="panel-heading">
            <div>
              <h2>Transaction Activity Pulse</h2>
              <p>Recent entry amounts across your timeline</p>
            </div>
            <span className="period-label">Line Chart</span>
          </div>

          <div className="analytics-chart">
            {pulseData.length > 0 ? (
              <ResponsiveContainer
                width="100%"
                height="100%"
                initialDimension={{ width: 420, height: 320 }}
              >
                <LineChart data={pulseData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="label" />
                  <YAxis />
                  <Tooltip contentStyle={darkTooltipStyle} />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    name="Amount"
                    stroke="#f5a623"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#fbbf24" }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="no-data">Add transactions to see your activity pulse chart.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Analytics;


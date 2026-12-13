import {
  buildMonthlyTrend,
  buildTransactionsCSV,
  calculateCategorySpending,
  calculateTotals,
  filterTransactions,
  formatCurrency,
  normalizeTransaction,
} from "./finance";

describe("finance utility unit tests", () => {
  test("formatCurrency formats positive, negative, and zero values in INR", () => {
    expect(formatCurrency(56000)).toBe("₹56,000");
    expect(formatCurrency(0)).toBe("₹0");
    expect(formatCurrency(-450)).toBe("-₹450");
    expect(formatCurrency(1200, "$")).toBe("$1,200");
  });

  test("normalizeTransaction converts legacy Title Case types and category names", () => {
    const normalized = normalizeTransaction({
      id: 1,
      title: "Lunch",
      type: "Expense",
      category: "Food & Dining",
      amount: "350",
      date: "2026-12-10",
    });

    expect(normalized).toEqual({
      id: 1,
      title: "Lunch",
      type: "expense",
      category: "Food",
      amount: 350,
      date: "2026-12-10",
    });
  });

  test("calculateTotals computes income, expense, balance, and savingsRate", () => {
    const sample = [
      { id: 1, type: "income", amount: 50000 },
      { id: 2, type: "expense", amount: 15000 },
      { id: 3, type: "expense", amount: 5000 },
    ];

    expect(calculateTotals(sample)).toEqual({
      income: 50000,
      expense: 20000,
      balance: 30000,
      savingsRate: 60,
    });

    expect(calculateTotals([])).toEqual({
      income: 0,
      expense: 0,
      balance: 0,
      savingsRate: 0,
    });
  });

  test("calculateCategorySpending aggregates expenses and skips empty categories", () => {
    const sample = [
      { id: 1, type: "income", category: "Income", amount: 50000 },
      { id: 2, type: "expense", category: "Food", amount: 1200 },
      { id: 3, type: "expense", category: "Food", amount: 800 },
      { id: 4, type: "expense", category: "Transport", amount: 500 },
    ];

    const result = calculateCategorySpending(sample);
    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({ name: "Food", value: 2000 });
    expect(result[1]).toMatchObject({ name: "Transport", value: 500 });
  });

  test("buildMonthlyTrend maps transactions into 6 monthly buckets", () => {
    const refDate = new Date("2026-12-13T00:00:00Z");
    const sample = [
      { type: "income", amount: 40000, date: "2026-12-01" },
      { type: "expense", amount: 12000, date: "2026-12-05" },
      { type: "expense", amount: 3000, date: "2026-11-18" },
    ];

    const trend = buildMonthlyTrend(sample, refDate);
    expect(trend).toHaveLength(6);
    expect(trend[5]).toEqual({ month: "Dec", income: 40000, expense: 12000 });
    expect(trend[4]).toEqual({ month: "Nov", income: 0, expense: 3000 });
  });

  test("filterTransactions filters by tab, month, and search query", () => {
    const sample = [
      { id: 1, title: "Salary", type: "income", category: "Income", date: "2026-12-01" },
      { id: 2, title: "Swiggy Order", type: "expense", category: "Food", date: "2026-12-10" },
      { id: 3, title: "Metro Card", type: "expense", category: "Transport", date: "2026-11-22" },
    ];

    expect(filterTransactions(sample, "Income", "", "2026-12")).toHaveLength(1);
    expect(filterTransactions(sample, "Expense", "", "2026-12")).toHaveLength(2);
    expect(filterTransactions(sample, "This Month", "", "2026-12")).toHaveLength(2);
    expect(filterTransactions(sample, "All", "swiggy", "2026-12")).toHaveLength(1);
  });

  test("buildTransactionsCSV generates escaped CSV rows", () => {
    const csv = buildTransactionsCSV([
      {
        date: "2026-12-10",
        title: 'Dinner, "Cafe"',
        type: "expense",
        category: "Food",
        amount: 650,
        note: "Friends",
      },
    ]);

    expect(csv).toContain("Date,Title,Type,Category,Amount,Note");
    expect(csv).toContain('"Dinner, ""Cafe"""');
  });
});

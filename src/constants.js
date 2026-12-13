export const EXPENSE_CATEGORIES = [
  "Food",
  "Transport",
  "Bills",
  "Shopping",
  "Entertainment",
  "Other",
];

export const DEFAULT_BUDGETS = {
  Food: 9000,
  Transport: 6000,
  Bills: 8000,
  Shopping: 10000,
  Entertainment: 5000,
  Other: 5000,
};

export const CATEGORY_COLORS = {
  Food: "#f5a623",
  Transport: "#5264a3",
  Bills: "#20a36a",
  Shopping: "#b45ac8",
  Entertainment: "#e76f51",
  Other: "#64748b",
};

export const CATEGORY_ICONS = {
  Food: "🍴",
  Transport: "🚗",
  Bills: "⚡",
  Shopping: "🛍️",
  Entertainment: "🎬",
  Other: "📦",
};

export const DEMO_TRANSACTIONS = [
  {
    id: 101,
    title: "Monthly Salary",
    type: "income",
    amount: 56000,
    category: "Income",
    date: "2026-12-01",
    note: "December payout",
  },
  {
    id: 102,
    title: "Freelance UI Project",
    type: "income",
    amount: 12000,
    category: "Income",
    date: "2026-12-08",
    note: "Landing page design",
  },
  {
    id: 103,
    title: "Grocery Store",
    type: "expense",
    amount: 2340,
    category: "Food",
    date: "2026-12-05",
    note: "Monthly essentials",
  },
  {
    id: 104,
    title: "Electricity Bill",
    type: "expense",
    amount: 1840,
    category: "Bills",
    date: "2026-12-06",
    note: "December cycle",
  },
  {
    id: 105,
    title: "Metro & Cab Rides",
    type: "expense",
    amount: 980,
    category: "Transport",
    date: "2026-12-09",
    note: "College & office commute",
  },
  {
    id: 106,
    title: "Swiggy Dinner",
    type: "expense",
    amount: 460,
    category: "Food",
    date: "2026-12-11",
    note: "Dinner with friends",
  },
  {
    id: 107,
    title: "Winter Jacket",
    type: "expense",
    amount: 2600,
    category: "Shopping",
    date: "2026-12-12",
    note: "Seasonal shopping",
  },
];

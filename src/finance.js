import { env } from "../config/env";
import { CATEGORY_COLORS, EXPENSE_CATEGORIES } from "./constants";

const LEGACY_CATEGORY_MAP = {
  "Food & Dining": "Food",
  "Bills & Utilities": "Bills",
};

/**
 * Formats a number as localized currency (e.g. ₹12,500).
 */
export function formatCurrency(value, symbol = env.currencySymbol) {
  const num = Number(value) || 0;
  const absFormatted = Math.abs(num).toLocaleString("en-IN");
  return num < 0 ? `-${symbol}${absFormatted}` : `${symbol}${absFormatted}`;
}

/**
 * Normalizes legacy transaction records so older saved items
 * ("Expense", "Food & Dining") match the unified lowercase types and categories.
 */
export function normalizeTransaction(tx) {
  if (!tx || typeof tx !== "object") return null;
  const normalizedType =
    String(tx.type || "expense").toLowerCase() === "income"
      ? "income"
      : "expense";
  const rawCategory = tx.category || (normalizedType === "income" ? "Income" : "Other");
  const normalizedCategory =
    normalizedType === "income"
      ? "Income"
      : LEGACY_CATEGORY_MAP[rawCategory] || rawCategory;

  return {
    ...tx,
    type: normalizedType,
    category: normalizedCategory,
    amount: Number(tx.amount) || 0,
    title: tx.title || "Untitled",
    date: tx.date || new Date().toISOString().split("T")[0],
  };
}

/**
 * Computes total income, total expense, net balance, and savings rate (%).
 */
export function calculateTotals(transactions = []) {
  let income = 0;
  let expense = 0;

  for (const item of transactions) {
    const amount = Number(item.amount) || 0;
    if (String(item.type).toLowerCase() === "income") {
      income += amount;
    } else {
      expense += amount;
    }
  }

  const balance = income - expense;
  const savingsRate = income > 0 ? Math.round((balance / income) * 100) : 0;

  return { income, expense, balance, savingsRate };
}

/**
 * Returns total expense spent per category, filtered to categories with > 0 spend.
 */
export function calculateCategorySpending(
  transactions = [],
  categories = EXPENSE_CATEGORIES
) {
  const totalsByCategory = {};

  for (const cat of categories) {
    totalsByCategory[cat] = 0;
  }

  for (const item of transactions) {
    if (String(item.type).toLowerCase() !== "expense") continue;
    const cat = LEGACY_CATEGORY_MAP[item.category] || item.category || "Other";
    const key = totalsByCategory[cat] !== undefined ? cat : "Other";
    totalsByCategory[key] += Number(item.amount) || 0;
  }

  return categories
    .map((name) => ({
      name,
      value: totalsByCategory[name] || 0,
      color: CATEGORY_COLORS[name] || "#64748b",
    }))
    .filter((entry) => entry.value > 0);
}

/**
 * Returns total expense for a single category.
 */
export function getCategorySpent(transactions = [], categoryName) {
  return transactions
    .filter(
      (t) =>
        String(t.type).toLowerCase() === "expense" &&
        (LEGACY_CATEGORY_MAP[t.category] || t.category) === categoryName
    )
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
}

/**
 * Builds a 6-month income vs expense trend using actual transaction dates.
 * Falls back to the current month if no transactions exist.
 */
export function buildMonthlyTrend(transactions = [], referenceDate = new Date()) {
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const buckets = [];
  const bucketMap = new Map();

  for (let i = 5; i >= 0; i--) {
    const d = new Date(referenceDate.getFullYear(), referenceDate.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const entry = {
      key,
      month: monthNames[d.getMonth()],
      income: 0,
      expense: 0,
    };
    buckets.push(entry);
    bucketMap.set(key, entry);
  }

  for (const tx of transactions) {
    if (!tx.date || typeof tx.date !== "string") continue;
    const key = tx.date.slice(0, 7);
    const bucket = bucketMap.get(key);
    if (!bucket) continue;
    const amount = Number(tx.amount) || 0;
    if (String(tx.type).toLowerCase() === "income") {
      bucket.income += amount;
    } else {
      bucket.expense += amount;
    }
  }

  return buckets.map(({ month, income, expense }) => ({ month, income, expense }));
}

/**
 * Filters transactions by type/month tab and search keyword.
 */
export function filterTransactions(
  transactions = [],
  filter = "All",
  search = "",
  currentMonthPrefix = new Date().toISOString().slice(0, 7)
) {
  let result = [...transactions];

  if (filter === "Income") {
    result = result.filter((t) => String(t.type).toLowerCase() === "income");
  } else if (filter === "Expense") {
    result = result.filter((t) => String(t.type).toLowerCase() === "expense");
  } else if (filter === "This Month") {
    result = result.filter((t) => String(t.date || "").startsWith(currentMonthPrefix));
  }

  const query = search.trim().toLowerCase();
  if (query) {
    result = result.filter(
      (t) =>
        String(t.title || "").toLowerCase().includes(query) ||
        String(t.category || "").toLowerCase().includes(query) ||
        String(t.note || "").toLowerCase().includes(query)
    );
  }

  return result;
}

/**
 * Converts a list of transactions into a CSV string for export.
 */
export function buildTransactionsCSV(transactions = []) {
  const headers = ["Date", "Title", "Type", "Category", "Amount", "Note"];
  const escapeCSV = (val) => {
    const str = String(val ?? "");
    return `"${str.replaceAll('"', '""')}"`;
  };

  const rows = transactions.map((t) =>
    [t.date, t.title, t.type, t.category, t.amount, t.note || ""]
      .map(escapeCSV)
      .join(",")
  );

  return [headers.join(","), ...rows].join("\n");
}

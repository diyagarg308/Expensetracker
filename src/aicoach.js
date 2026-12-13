import {
  calculateCategorySpending,
  calculateTotals,
  formatCurrency,
  getCategorySpent,
} from "./finance";
import { calculatePlayerStats } from "./gamification";

/**
 * Rule-based local AI Finance Coach that inspects the user's real
 * transactions, budgets, savings goal, and XP stats to answer questions.
 */
export function generateAiResponse(
  rawPrompt,
  { transactions = [], budgets = {}, savingsGoal = 10000 } = {}
) {
  const query = String(rawPrompt || "").trim().toLowerCase();
  const { income, expense, balance, savingsRate } = calculateTotals(transactions);
  const categories = calculateCategorySpending(transactions);
  const topCategory = [...categories].sort((a, b) => b.value - a.value)[0];
  const stats = calculatePlayerStats(transactions, budgets);

  const overBudgetList = Object.keys(budgets).filter(
    (cat) => getCategorySpent(transactions, cat) > (Number(budgets[cat]) || 0)
  );

  if (!query || query.includes("help") || query.includes("hello") || query.includes("hi")) {
    return {
      reply: `You currently have ${transactions.length} saved transaction(s) with a net balance of ${formatCurrency(balance)}. Ask me about your spending, budgets, savings goal, or XP rank!`,
      actionPage: transactions.length === 0 ? "transactions" : "summary",
      actionLabel: transactions.length === 0 ? "Add First Transaction →" : "Open Summary Report →",
    };
  }

  if (query.includes("spend") || query.includes("top") || query.includes("where") || query.includes("category")) {
    if (!topCategory) {
      return {
        reply: "You haven't logged any expenses yet—your spending is ₹0. Add an expense to see category insights.",
        actionPage: "transactions",
        actionLabel: "Log an Expense →",
      };
    }
    return {
      reply: `Total spending is ${formatCurrency(expense)}. Your highest category is ${topCategory.name} at ${formatCurrency(topCategory.value)}. Check Analytics for the full multi-chart breakdown.`,
      actionPage: "analytics",
      actionLabel: "View Analytics Charts →",
    };
  }

  if (query.includes("budget") || query.includes("limit") || query.includes("over")) {
    if (overBudgetList.length > 0) {
      return {
        reply: `Heads up! You are over budget in: ${overBudgetList.join(", ")}. Consider adjusting limits or slowing spending in those categories.`,
        actionPage: "budget",
        actionLabel: "Review Budgets →",
      };
    }
    return {
      reply: "All of your spending categories are safely within their monthly budget limits!",
      actionPage: "budget",
      actionLabel: "Manage Budgets →",
    };
  }

  if (query.includes("save") || query.includes("saving") || query.includes("goal")) {
    const remaining = Math.max(savingsGoal - Math.max(balance, 0), 0);
    return {
      reply:
        income === 0
          ? `Your savings rate is 0% right now. Log your income and keep expenses low to reach your ${formatCurrency(savingsGoal)} savings goal.`
          : `Your savings rate is ${savingsRate}% (${formatCurrency(balance)} net). ${
              remaining === 0
                ? "You have reached your savings goal!"
                : `You need ${formatCurrency(remaining)} more to hit your ${formatCurrency(savingsGoal)} target.`
            }`,
      actionPage: "summary",
      actionLabel: "Check Savings Goal →",
    };
  }

  if (query.includes("xp") || query.includes("level") || query.includes("rank") || query.includes("badge") || query.includes("game")) {
    return {
      reply: `You are Level ${stats.level} (${stats.rank}) with ${stats.xp} XP and ${stats.unlockedCount}/5 badges unlocked. Active quest: ${stats.activeQuest}.`,
      actionPage: "dashboard",
      actionLabel: "Open Player HUD →",
    };
  }

  return {
    reply: `Snapshot: Income ${formatCurrency(income)}, Expense ${formatCurrency(expense)}, Balance ${formatCurrency(balance)} (${stats.rank}, Lv ${stats.level}). Try asking about spending, budgets, savings, or XP!`,
    actionPage: "history",
    actionLabel: "View Saved History →",
  };
}

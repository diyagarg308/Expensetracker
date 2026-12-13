import { calculateTotals, getCategorySpent } from "./finance";

export const RANKS = [
  { minLevel: 1, title: "Budget Rookie", badge: "🌱" },
  { minLevel: 2, title: "Coin Keeper", badge: "🪙" },
  { minLevel: 3, title: "Smart Saver", badge: "🛡️" },
  { minLevel: 4, title: "Wealth Tactician", badge: "⚡" },
  { minLevel: 5, title: "Finance Master", badge: "👑" },
];

/**
 * Computes gamified XP, player level, rank, missions, combo multiplier,
 * and unlockable badges from the user's real transactions and budgets.
 */
export function calculatePlayerStats(transactions = [], budgets = {}) {
  const { income, expense, savingsRate } = calculateTotals(transactions);
  const categories = Object.keys(budgets);

  const hasTransactions = transactions.length > 0;
  const hasIncome = income > 0;
  const hasExpense = expense > 0;
  const healthySavings = hasIncome && savingsRate >= 20;
  const allWithinBudget =
    hasExpense &&
    categories.length > 0 &&
    categories.every(
      (cat) => getCategorySpent(transactions, cat) <= (Number(budgets[cat]) || 0)
    );
  const trackerPro = transactions.length >= 5;

  const badges = [
    {
      id: "first_entry",
      icon: "⚡",
      name: "First Step",
      description: "Log your very first transaction",
      unlocked: hasTransactions,
      xpReward: 25,
    },
    {
      id: "income_stream",
      icon: "💰",
      name: "Income Boost",
      description: "Record an income entry",
      unlocked: hasIncome,
      xpReward: 30,
    },
    {
      id: "savings_hero",
      icon: "🛡️",
      name: "Savings Hero",
      description: "Achieve a 20%+ savings rate",
      unlocked: healthySavings,
      xpReward: 50,
    },
    {
      id: "budget_guardian",
      icon: "🏆",
      name: "Budget Guardian",
      description: "Stay within all category limits",
      unlocked: allWithinBudget,
      xpReward: 50,
    },
    {
      id: "tracker_pro",
      icon: "🔥",
      name: "Streak Master",
      description: "Log 5 or more transactions",
      unlocked: trackerPro,
      xpReward: 45,
    },
  ];

  const missions = [
    {
      id: "m_log",
      title: "Log at least 3 transactions",
      done: transactions.length >= 3,
      progress: `${Math.min(transactions.length, 3)}/3`,
    },
    {
      id: "m_save",
      title: "Maintain 20%+ savings rate",
      done: healthySavings,
      progress: `${Math.max(savingsRate, 0)}%`,
    },
    {
      id: "m_budget",
      title: "Keep all categories under budget",
      done: allWithinBudget,
      progress: allWithinBudget ? "Safe" : hasExpense ? "Check" : "Pending",
    },
  ];

  const baseXp = transactions.length * 25;
  const badgeXp = badges
    .filter((b) => b.unlocked)
    .reduce((sum, b) => sum + b.xpReward, 0);
  const xp = baseXp + badgeXp;

  const xpMultiplier = healthySavings ? "1.5x" : hasTransactions ? "1.2x" : "1.0x";
  const level = Math.floor(xp / 100) + 1;
  const xpIntoLevel = xp % 100;
  const xpForNextLevel = 100;
  const progressPercent = Math.min(
    Math.round((xpIntoLevel / xpForNextLevel) * 100),
    100
  );

  const rankObj =
    [...RANKS].reverse().find((r) => level >= r.minLevel) || RANKS[0];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  let activeQuest = "Log your first transaction to earn +25 XP";
  if (hasTransactions && !hasIncome) {
    activeQuest = "Add an income entry to unlock Income Boost (+30 XP)";
  } else if (hasIncome && !trackerPro) {
    activeQuest = `Log ${5 - transactions.length} more transaction(s) for Streak Master`;
  } else if (!healthySavings) {
    activeQuest = "Keep your savings rate at 20% or higher (+50 XP)";
  } else if (!allWithinBudget) {
    activeQuest = "Keep every spending category under its monthly budget";
  } else {
    activeQuest = "All core quests complete! Keep your streak alive";
  }

  return {
    xp,
    level,
    rank: rankObj.title,
    rankIcon: rankObj.badge,
    xpIntoLevel,
    xpForNextLevel,
    progressPercent,
    xpMultiplier,
    badges,
    missions,
    unlockedCount,
    activeQuest,
  };
}

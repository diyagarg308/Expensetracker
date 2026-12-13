import { calculatePlayerStats } from "./gamification";

describe("gamification utility unit tests", () => {
  const budgets = { Food: 5000, Transport: 3000 };

  test("returns Level 1 Budget Rookie with 0 XP for empty transactions", () => {
    const stats = calculatePlayerStats([], budgets);
    expect(stats.xp).toBe(0);
    expect(stats.level).toBe(1);
    expect(stats.rank).toBe("Budget Rookie");
    expect(stats.unlockedCount).toBe(0);
  });

  test("unlocks badges and levels up as transactions and savings grow", () => {
    const txs = [
      { id: 1, type: "income", amount: 50000, category: "Income" },
      { id: 2, type: "expense", amount: 1200, category: "Food" },
      { id: 3, type: "expense", amount: 800, category: "Transport" },
      { id: 4, type: "expense", amount: 500, category: "Food" },
      { id: 5, type: "expense", amount: 400, category: "Transport" },
    ];

    const stats = calculatePlayerStats(txs, budgets);
    // 5 txs * 25 = 125 + all 5 badges (25+30+50+50+45 = 200) = 325 XP -> Level 4
    expect(stats.unlockedCount).toBe(5);
    expect(stats.xp).toBe(325);
    expect(stats.level).toBe(4);
    expect(stats.rank).toBe("Wealth Tactician");
  });
});

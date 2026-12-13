import { generateAiResponse } from "./aiCoach";

describe("aiCoach unit tests", () => {
  const sampleTxs = [
    { id: 1, title: "Salary", type: "income", amount: 50000, category: "Income", date: "2026-12-01" },
    { id: 2, title: "Dinner", type: "expense", amount: 6500, category: "Food", date: "2026-12-05" },
  ];
  const budgets = { Food: 5000, Transport: 3000 };

  test("answers spending questions using real category totals", () => {
    const res = generateAiResponse("Where am I spending the most?", {
      transactions: sampleTxs,
      budgets,
    });
    expect(res.reply).toContain("Food");
    expect(res.reply).toContain("₹6,500");
    expect(res.actionPage).toBe("analytics");
  });

  test("detects over-budget categories accurately", () => {
    const res = generateAiResponse("Am I over budget?", {
      transactions: sampleTxs,
      budgets,
    });
    expect(res.reply).toContain("Food");
    expect(res.actionPage).toBe("budget");
  });

  test("reports savings goal and XP level accurately", () => {
    const savingsRes = generateAiResponse("How is my savings goal?", {
      transactions: sampleTxs,
      budgets,
      savingsGoal: 60000,
    });
    expect(savingsRes.reply).toContain("87%");
    expect(savingsRes.actionPage).toBe("summary");

    const xpRes = generateAiResponse("What is my level and XP?", {
      transactions: sampleTxs,
      budgets,
    });
    expect(xpRes.reply).toContain("Level");
    expect(xpRes.actionPage).toBe("dashboard");
  });
});

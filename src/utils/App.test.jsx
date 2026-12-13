import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

describe("ExpenseIQ Login-First, New vs Returning User & Multi-Page Integration Flow", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("login page opens first; new user starts at ₹0; returning user lands on History + Today's Help", async () => {
    const user = userEvent.setup();
    render(<App />);

    // 1. Login page is FIRST on open
    expect(screen.getByRole("heading", { name: /welcome back/i })).toBeInTheDocument();

    // Validation works inline without blocking alert()
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/please enter both email and password/i);

    // 2. New user signs up and signs in
    await user.type(screen.getByLabelText(/email/i), "student@btech.edu");
    await user.type(screen.getByLabelText(/password/i), "pass123");
    await user.click(screen.getByRole("button", { name: /sign up/i }));
    expect(screen.getByRole("status")).toHaveTextContent(/account created successfully/i);

    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    // 3. New user lands on Dashboard with ₹0 amounts and 0% savings
    await waitFor(() =>
      expect(screen.getByText(/your financial snapshot/i)).toBeInTheDocument()
    );
    expect(screen.getAllByText("₹0").length).toBeGreaterThanOrEqual(3);
    expect(screen.getByRole("heading", { name: "0%" })).toBeInTheDocument();

    // 4. Add a transaction -> saves to history and updates Dashboard & Summary
    await user.click(screen.getByRole("button", { name: /^transactions$/i }));
    await waitFor(() =>
      expect(screen.getByText(/smart transaction entry/i)).toBeInTheDocument()
    );

    await user.type(screen.getByLabelText(/amount/i), "1500");
    await user.type(screen.getByLabelText(/note \/ title/i), "College Books");
    await user.click(screen.getByRole("button", { name: /save transaction/i }));

    expect(screen.getByText("College Books")).toBeInTheDocument();

    // Verify Summary page shows the new transaction stats
    await user.click(screen.getByRole("button", { name: /^summary$/i }));
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: /executive summary/i })).toBeInTheDocument()
    );
    expect(screen.getByText("College Books")).toBeInTheDocument();

    // 5. Sign out
    await user.click(screen.getByRole("button", { name: /sign out/i }));
    expect(screen.getByRole("heading", { name: /welcome back/i })).toBeInTheDocument();

    // 6. Returning (past) user logs back in -> lands FIRST on History + What do you need help with today?
    await user.type(screen.getByLabelText(/email/i), "student@btech.edu");
    await user.type(screen.getByLabelText(/password/i), "pass123");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: /your saved history/i })
      ).toBeInTheDocument()
    );
    expect(screen.getByText("College Books")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /what do you need help with today\?/i })
    ).toBeInTheDocument();

    // Interactive help prompt chip responds with personalized insight
    await user.click(screen.getByRole("button", { name: /analyze my spending/i }));
    expect(screen.getByText(/highest spending category is food/i)).toBeInTheDocument();

    // Open floating AI Finance Coach widget and ask a question
    await user.click(screen.getByRole("button", { name: /how can i help\?/i }));
    expect(screen.getByText(/expenseiq ai coach/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /what is my xp level\?/i }));
    expect(screen.getByText(/you are level/i)).toBeInTheDocument();

    // Navigate to Analytics and verify enhanced multi-chart suite
    await user.click(screen.getByRole("button", { name: /^analytics$/i }));
    await waitFor(() =>
      expect(screen.getByText(/cumulative net savings growth/i)).toBeInTheDocument()
    );
    expect(screen.getByText(/transaction activity pulse/i)).toBeInTheDocument();

    // Return to History, delete entry
    await user.click(screen.getByRole("button", { name: /^history$/i }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /delete college books/i })).toBeInTheDocument()
    );
    await user.click(screen.getByRole("button", { name: /delete college books/i }));
    expect(screen.queryByText("College Books")).not.toBeInTheDocument();
  }, 45000);
});
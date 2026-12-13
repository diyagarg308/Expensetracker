import { Suspense, lazy, useCallback, useMemo, useRef, useState } from "react";
import AiAssistant from "./components/AiAssistant";
import ConfettiBurst from "./components/ConfettiBurst";
import ErrorBoundary from "./components/ErrorBoundary";
import Login from "./components/Login";
import Navbar from "./components/Navbar";
import PageLoader from "./components/PageLoader";
import VfxBackground from "./components/VfxBackground";
import { DEFAULT_BUDGETS, DEMO_TRANSACTIONS } from "./utils/constants";
import { normalizeTransaction } from "./utils/finance";
import { calculatePlayerStats } from "./utils/gamification";
import {
  playClickSfx,
  playCoinSfx,
  playExpenseSfx,
  playLevelUpSfx,
} from "./utils/sfx";
import {
  getStorageItem,
  getStorageJSON,
  removeStorageItem,
  setStorageJSON,
} from "./utils/storage";
import "./App.css";
import "./vfx.css";

// Code splitting with React.lazy():
// Login is loaded eagerly because it is the initial entry screen,
// while heavy post-login pages and charts are lazy-loaded on demand.
const Home = lazy(() => import("./components/Home"));
const Dashboard = lazy(() => import("./components/Dashboard"));
const Transactions = lazy(() => import("./components/Transactions"));
const History = lazy(() => import("./components/History"));
const Summary = lazy(() => import("./components/Summary"));
const Analytics = lazy(() => import("./components/Analytics"));
const Budget = lazy(() => import("./components/Budget"));

function loadUserTransactions(email) {
  if (!email) return [];
  const saved = getStorageJSON(`expenseIQ_transactions_${email}`, []);
  return Array.isArray(saved)
    ? saved.map(normalizeTransaction).filter(Boolean)
    : [];
}

function loadUserBudgets(email) {
  if (!email) return { ...DEFAULT_BUDGETS };
  const saved = getStorageJSON(`expenseIQ_budgets_${email}`, null);
  return saved && typeof saved === "object"
    ? { ...DEFAULT_BUDGETS, ...saved }
    : { ...DEFAULT_BUDGETS };
}

function loadUserSavingsGoal(email) {
  if (!email) return 10000;
  const saved = getStorageJSON(`expenseIQ_goal_${email}`, 10000);
  return Number(saved) >= 0 ? Number(saved) : 10000;
}

function App() {
  const [userEmail, setUserEmail] = useState(() => {
    const remembered = getStorageItem("rememberMe", "");
    const savedEmail = getStorageItem("userEmail", "");
    return remembered === "true" && savedEmail ? savedEmail : "";
  });

  // Login page is always the initial screen unless a remembered session exists
  const [screen, setScreen] = useState(() => (userEmail ? "app" : "login"));

  const [isReturningUser, setIsReturningUser] = useState(() => {
    if (!userEmail) return false;
    const meta = getStorageJSON(`expenseIQ_userMeta_${userEmail}`, null);
    return Boolean(meta?.hasVisited || loadUserTransactions(userEmail).length > 0);
  });

  // Returning users open on History first; new users start at ₹0 on Dashboard
  const [page, setPage] = useState(() =>
    userEmail && isReturningUser ? "history" : "dashboard"
  );

  // Always use the dark background theme across the entire website
  const theme = "arcade";
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [burstKey, setBurstKey] = useState(0);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const [transactions, setTransactions] = useState(() =>
    userEmail ? loadUserTransactions(userEmail) : []
  );

  const [budgets, setBudgets] = useState(() =>
    userEmail ? loadUserBudgets(userEmail) : { ...DEFAULT_BUDGETS }
  );

  const [savingsGoal, setSavingsGoal] = useState(() =>
    userEmail ? loadUserSavingsGoal(userEmail) : 10000
  );

  const playerStats = useMemo(
    () => calculatePlayerStats(transactions, budgets),
    [transactions, budgets]
  );

  const showToast = useCallback((message, icon = "✨") => {
    setToast({ id: Date.now(), message, icon });
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  const handleToggleSfx = useCallback(() => {
    setSfxEnabled((prev) => {
      const next = !prev;
      if (next) playCoinSfx(true);
      return next;
    });
  }, []);

  const handlePageChange = useCallback(
    (nextPage) => {
      playClickSfx(sfxEnabled);
      setPage(nextPage);
    },
    [sfxEnabled]
  );

  const handleLogin = useCallback(
    (emailFromForm) => {
      const email = emailFromForm || getStorageItem("userEmail", "");
      const savedTx = loadUserTransactions(email);
      const userMeta = getStorageJSON(`expenseIQ_userMeta_${email}`, null);
      const returning = Boolean(userMeta?.hasVisited || savedTx.length > 0);

      setStorageJSON(`expenseIQ_userMeta_${email}`, {
        hasVisited: true,
        lastLogin: new Date().toISOString(),
      });

      setUserEmail(email);
      setIsReturningUser(returning);
      setTransactions(savedTx);
      setBudgets(loadUserBudgets(email));
      setSavingsGoal(loadUserSavingsGoal(email));

      // Past user -> show History first + "What do you need help with today?"
      // New user -> start fresh at ₹0 on Dashboard
      setPage(returning ? "history" : "dashboard");
      setScreen("app");

      playCoinSfx(sfxEnabled);
      showToast(
        returning
          ? `Welcome back! Loaded your saved history (${savedTx.length} entries).`
          : "Fresh account ready! All amounts start at ₹0.",
        returning ? "📜" : "🎮"
      );
    },
    [sfxEnabled, showToast]
  );

  const handleLogout = useCallback(() => {
    playClickSfx(sfxEnabled);
    removeStorageItem("rememberMe");
    removeStorageItem("userEmail");
    setUserEmail("");
    setIsReturningUser(false);
    setTransactions([]);
    setBudgets({ ...DEFAULT_BUDGETS });
    setSavingsGoal(10000);
    setScreen("login");
  }, [sfxEnabled]);

  const handleTransactionsChange = useCallback(
    (newTransactions) => {
      const normalized = newTransactions.map(normalizeTransaction).filter(Boolean);
      const prevStats = calculatePlayerStats(transactions, budgets);
      const nextStats = calculatePlayerStats(normalized, budgets);

      setTransactions(normalized);

      const email = userEmail || getStorageItem("userEmail", "");
      if (email) {
        setStorageJSON(`expenseIQ_transactions_${email}`, normalized);
      }

      if (normalized.length > transactions.length) {
        const newest = normalized[0];
        if (nextStats.level > prevStats.level) {
          playLevelUpSfx(sfxEnabled);
          setBurstKey((k) => k + 1);
          showToast(
            `Level Up! Reached Lv ${nextStats.level} (${nextStats.rank})`,
            "👑"
          );
        } else if (nextStats.unlockedCount > prevStats.unlockedCount) {
          playLevelUpSfx(sfxEnabled);
          setBurstKey((k) => k + 1);
          showToast("New Achievement Unlocked! Saved to history", "🏆");
        } else if (newest?.type === "income") {
          playCoinSfx(sfxEnabled);
          setBurstKey((k) => k + 1);
          showToast("+25 XP · Income saved to history!", "💰");
        } else {
          playExpenseSfx(sfxEnabled);
          showToast("+25 XP · Expense saved to history!", "⚡");
        }
      } else if (normalized.length < transactions.length) {
        playClickSfx(sfxEnabled);
      }
    },
    [budgets, sfxEnabled, showToast, transactions, userEmail]
  );

  const handleDeleteTransaction = useCallback(
    (id) => {
      handleTransactionsChange(transactions.filter((tx) => tx.id !== id));
    },
    [handleTransactionsChange, transactions]
  );

  const handleBudgetsChange = useCallback(
    (newBudgets) => {
      setBudgets(newBudgets);
      const email = userEmail || getStorageItem("userEmail", "");
      if (email) {
        setStorageJSON(`expenseIQ_budgets_${email}`, newBudgets);
      }
    },
    [userEmail]
  );

  const handleSavingsGoalChange = useCallback(
    (value) => {
      const numeric = Math.max(0, Number(value) || 0);
      setSavingsGoal(numeric);
      const email = userEmail || getStorageItem("userEmail", "");
      if (email) {
        setStorageJSON(`expenseIQ_goal_${email}`, numeric);
      }
    },
    [userEmail]
  );

  const handleLoadDemo = useCallback(() => {
    playLevelUpSfx(sfxEnabled);
    setBurstKey((k) => k + 1);
    const normalized = DEMO_TRANSACTIONS.map(normalizeTransaction).filter(Boolean);
    setTransactions(normalized);
    const email = userEmail || getStorageItem("userEmail", "");
    if (email) {
      setStorageJSON(`expenseIQ_transactions_${email}`, normalized);
    }
    showToast("Sample Quest Loaded & Saved to History!", "🎉");
  }, [sfxEnabled, showToast, userEmail]);

  return (
    <ErrorBoundary>
      <div className={`app-shell theme-${theme}`}>
        <VfxBackground />
        <ConfettiBurst burstKey={burstKey} />

        {toast && (
          <div className="game-toast" role="status" aria-live="polite">
            <span className="game-toast-icon" aria-hidden="true">
              {toast.icon}
            </span>
            <span>{toast.message}</span>
          </div>
        )}

        {screen === "login" && (
          <Login
            onLogin={handleLogin}
            onExploreHome={() => {
              playClickSfx(sfxEnabled);
              setScreen("home");
            }}
          />
        )}

        {screen === "home" && (
          <Suspense fallback={<PageLoader label="Loading overview..." />}>
            <Home
              theme={theme}
              onGetStarted={() => {
                playClickSfx(sfxEnabled);
                setScreen("login");
              }}
            />
          </Suspense>
        )}

        {screen === "app" && (
          <div className="app">
            <Navbar
              page={page}
              setPage={handlePageChange}
              userEmail={userEmail}
              onLogout={handleLogout}
              playerStats={playerStats}
              sfxEnabled={sfxEnabled}
              onToggleSfx={handleToggleSfx}
            />

            <main className="main-content">
              <Suspense fallback={<PageLoader label="Loading view..." />}>
                {page === "dashboard" && (
                  <Dashboard
                    transactions={transactions}
                    budgets={budgets}
                    setPage={handlePageChange}
                    onLoadDemo={handleLoadDemo}
                  />
                )}

                {page === "transactions" && (
                  <Transactions
                    transactions={transactions}
                    setTransactions={handleTransactionsChange}
                    budgets={budgets}
                  />
                )}

                {page === "history" && (
                  <History
                    transactions={transactions}
                    budgets={budgets}
                    setPage={handlePageChange}
                    onDeleteTransaction={handleDeleteTransaction}
                    isReturningUser={isReturningUser}
                    userEmail={userEmail}
                  />
                )}

                {page === "summary" && (
                  <Summary
                    transactions={transactions}
                    budgets={budgets}
                    savingsGoal={savingsGoal}
                    onSavingsGoalChange={handleSavingsGoalChange}
                    setPage={handlePageChange}
                  />
                )}

                {page === "analytics" && (
                  <Analytics transactions={transactions} />
                )}

                {page === "budget" && (
                  <Budget
                    transactions={transactions}
                    budgets={budgets}
                    setBudgets={handleBudgetsChange}
                  />
                )}
              </Suspense>
            </main>

            <AiAssistant
              transactions={transactions}
              budgets={budgets}
              savingsGoal={savingsGoal}
              userEmail={userEmail}
              onNavigate={handlePageChange}
            />
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}

export default App;
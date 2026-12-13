import React, { useState } from "react";
import { generateAiResponse } from "../utils/aiCoach";

const QUICK_PROMPTS = [
  "Where am I spending the most?",
  "Am I over budget?",
  "How is my savings goal?",
  "What is my XP level?",
];

/**
 * Floating interactive AI Finance Coach widget ("How can I help you today?").
 * Analyzes the user's live transactions, budgets, and XP stats locally.
 */
const AiAssistant = React.memo(function AiAssistant({
  transactions,
  budgets,
  savingsGoal,
  userEmail,
  onNavigate,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(() => [
    {
      id: 1,
      sender: "ai",
      text: `Hi ${userEmail ? userEmail.split("@")[0] : "there"}! How can I help you with your finances today?`,
      actionPage: null,
      actionLabel: "",
    },
  ]);

  const askCoach = (question) => {
    const clean = question.trim();
    if (!clean) return;

    const result = generateAiResponse(clean, {
      transactions,
      budgets,
      savingsGoal,
    });

    setMessages((prev) => [
      ...prev,
      { id: Date.now(), sender: "user", text: clean },
      {
        id: Date.now() + 1,
        sender: "ai",
        text: result.reply,
        actionPage: result.actionPage,
        actionLabel: result.actionLabel,
      },
    ]);
    setInput("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    askCoach(input);
  };

  return (
    <div className="ai-widget-root">
      {isOpen && (
        <section
          className="ai-drawer"
          aria-label="ExpenseIQ AI Finance Assistant"
        >
          <div className="ai-drawer-header">
            <div className="ai-header-title">
              <span className="ai-avatar" aria-hidden="true">
                🤖
              </span>
              <div>
                <strong>ExpenseIQ AI Coach</strong>
                <small>Ask anything about your money</small>
              </div>
            </div>
            <button
              type="button"
              className="ai-close-btn"
              aria-label="Close AI assistant"
              onClick={() => setIsOpen(false)}
            >
              ✕
            </button>
          </div>

          <div className="ai-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`ai-msg ${msg.sender}`}>
                <p>{msg.text}</p>
                {msg.actionPage && onNavigate && (
                  <button
                    type="button"
                    className="ai-jump-btn"
                    onClick={() => {
                      onNavigate(msg.actionPage);
                      setIsOpen(false);
                    }}
                  >
                    {msg.actionLabel}
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="ai-quick-chips">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="ai-chip-btn"
                onClick={() => askCoach(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <form className="ai-input-row" onSubmit={handleSubmit}>
            <input
              type="text"
              aria-label="Ask AI finance assistant"
              placeholder="How can I help you today?"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="ai-send-btn">
              Ask
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="ai-fab-btn glow-btn"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
      >
        <span aria-hidden="true">🤖</span>
        <span>{isOpen ? "Close AI" : "How can I help?"}</span>
      </button>
    </div>
  );
});

export default AiAssistant;

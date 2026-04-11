import { useState, useRef, useEffect } from "react";
import type { KeyboardEvent } from "react";

interface UserData {
  income: number;
  savings: number;
  expenses: number;
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface FinancialAnalysis {
  [key: string]: string;
}

interface AIResponse {
  summary?: string;
  financialAnalysis?: FinancialAnalysis;
  monthlyPlan?: {
    recommended_savings: string;
    recommended_spending: string;
    investment_suggestion: string;
  };
  riskLevel?: "low" | "medium" | "high";
  actionSteps?: string[];
  proTip?: string;
}

interface PresetQuestion {
  label: string;
  icon: string;
}

interface RiskStyle {
  bg: string;
  text: string;
  label: string;
}

const USER_DATA: UserData = { income: 50000, savings: 10000, expenses: 30000 };

const PRESET_QUESTIONS: PresetQuestion[] = [
  { label: "Can I afford a trip next month?", icon: "✈" },
  { label: "How should I save ₹1,00,000?", icon: "💰" },
  { label: "Should I invest or save first?", icon: "📈" },
  { label: "How do I manage increasing expenses?", icon: "📊" },
];

const RISK_COLORS: Record<string, RiskStyle> = {
  low: { bg: "#0f6e56", text: "#5dcaa5", label: "Low Risk" },
  medium: { bg: "#854f0b", text: "#ef9f27", label: "Medium Risk" },
  high: { bg: "#993c1d", text: "#f0997b", label: "High Risk" },
};

function TypingDots(): React.ReactNode {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "14px 18px" }}>
      <span style={{ fontSize: 13, color: "#c084fc", fontFamily: "'DM Sans', sans-serif" }}>
        AI is thinking
      </span>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 6, height: 6, borderRadius: "50%",
            background: "linear-gradient(135deg, #a855f7, #ec4899)",
            animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

function RichResponse({ data }: { data: AIResponse }): React.ReactNode {
  const risk = (data.riskLevel?.toLowerCase() ?? "medium") as string;
  const riskStyle: RiskStyle = RISK_COLORS[risk] ?? RISK_COLORS.medium;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {data.summary && (
        <div style={{
          background: "linear-gradient(135deg, rgba(168,85,247,0.18), rgba(236,72,153,0.12))",
          border: "1px solid rgba(168,85,247,0.3)",
          borderRadius: 16, padding: "14px 18px",
        }}>
          <p style={{ margin: 0, fontSize: 11, fontWeight: 600, letterSpacing: 1, color: "#c084fc", textTransform: "uppercase", marginBottom: 6 }}>
            Summary
          </p>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: "#f0e6ff" }}>{data.summary}</p>
        </div>
      )}

      {data.financialAnalysis && (
        <div>
          <p style={{ margin: "0 0 10px", fontSize: 11, fontWeight: 600, letterSpacing: 1, color: "#c084fc", textTransform: "uppercase" }}>
            Financial Analysis
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 10 }}>
            {Object.entries(data.financialAnalysis).map(([key, val]) => (
              <div key={key} style={{
                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 14, padding: "12px 14px",
              }}>
                <p style={{ margin: "0 0 4px", fontSize: 11, color: "#a78bfa", textTransform: "capitalize" }}>
                  {key.replace(/([A-Z])/g, " $1").trim()}
                </p>
                <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: "#f5f0ff" }}>{val}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.monthlyPlan && (
        <div style={{
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 14, padding: "14px 18px",
        }}>
          <p style={{ margin: "0 0 6px", fontSize: 11, fontWeight: 600, letterSpacing: 1, color: "#c084fc", textTransform: "uppercase" }}>
            Monthly Plan
          </p>
          <p style={{ margin: 0, fontSize: 14, color: "#e2d9f3" }}>Savings: {data.monthlyPlan.recommended_savings}</p>
          <p style={{ margin: 0, fontSize: 14, color: "#e2d9f3" }}>Spending: {data.monthlyPlan.recommended_spending}</p>
          <p style={{ margin: 0, fontSize: 14, color: "#e2d9f3" }}>{data.monthlyPlan.investment_suggestion}</p>
        </div>
      )}

      {data.riskLevel && (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 12, color: "#a78bfa" }}>Risk Level:</span>
          <span style={{
            background: riskStyle.bg, color: riskStyle.text,
            fontSize: 12, fontWeight: 600, padding: "4px 14px",
            borderRadius: 99, letterSpacing: 0.5,
          }}>
            {riskStyle.label}
          </span>
        </div>
      )}

      {(data.actionSteps?.length ?? 0) > 0 && (
        <div>
          <p style={{ margin: "0 0 10px", fontSize: 11, fontWeight: 600, letterSpacing: 1, color: "#c084fc", textTransform: "uppercase" }}>
            Action Steps
          </p>
          <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
            {data.actionSteps!.map((step, i) => (
              <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <span style={{
                  minWidth: 22, height: 22, borderRadius: "50%",
                  background: "linear-gradient(135deg, #7c3aed, #db2777)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 11, fontWeight: 700, color: "#fff", marginTop: 1,
                }}>
                  {i + 1}
                </span>
                <span style={{ fontSize: 14, lineHeight: 1.6, color: "#e2d9f3" }}>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {data.proTip && (
        <div style={{
          background: "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(219,39,119,0.1))",
          border: "1px solid rgba(167,139,250,0.3)",
          borderRadius: 14, padding: "14px 18px",
          borderLeft: "3px solid #a855f7",
        }}>
          <p style={{ margin: "0 0 4px", fontSize: 11, fontWeight: 700, letterSpacing: 1, color: "#f472b6", textTransform: "uppercase" }}>
            Pro Tip
          </p>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: "#f0e6ff", fontStyle: "italic" }}>{data.proTip}</p>
        </div>
      )}
    </div>
  );
}

function ChatMessage({ msg }: { msg: Message }): React.ReactNode {
  const isUser = msg.role === "user";
  let parsed: AIResponse | null = null;
  console.log("RAW MESSAGE:", msg.content);
  if (!isUser && msg.content) {
    try {
      const raw = JSON.parse(msg.content);
      parsed = {
        summary: raw.summary,
        financialAnalysis: raw.financialAnalysis,
        monthlyPlan: raw.monthlyPlan,
        riskLevel: raw.riskLevel,
        actionSteps: raw.actionSteps,
        proTip: raw.proTip,
      } as AIResponse;
    } catch {
      parsed = null;
    }
  }

  return (
    <div style={{
      display: "flex",
      justifyContent: isUser ? "flex-end" : "flex-start",
      marginBottom: 20,
      animation: "fadeSlideIn 0.35s ease-out forwards",
    }}>
      {!isUser && (
        <div style={{
          width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
          background: "linear-gradient(135deg, #7c3aed, #db2777)",
          display: "flex", alignItems: "center", justifyContent: "center",
          marginRight: 10, marginTop: 4, fontSize: 16,
        }}>
          🤖
        </div>
      )}
      <div style={{
        maxWidth: "78%",
        background: isUser
          ? "linear-gradient(135deg, #7c3aed, #9333ea)"
          : "rgba(255,255,255,0.06)",
        backdropFilter: "blur(12px)",
        border: isUser ? "none" : "1px solid rgba(255,255,255,0.1)",
        borderRadius: isUser ? "20px 6px 20px 20px" : "6px 20px 20px 20px",
        padding: parsed ? "18px 20px" : "12px 16px",
        color: "#f5f0ff",
        fontSize: 14,
        lineHeight: 1.6,
        fontFamily: "'DM Sans', sans-serif",
      }}>
        {parsed ? <RichResponse data={parsed} /> : msg.content}
      </div>
      {isUser && (
        <div style={{
          width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
          background: "rgba(255,255,255,0.1)",
          display: "flex", alignItems: "center", justifyContent: "center",
          marginLeft: 10, marginTop: 4, fontSize: 16,
        }}>
          👤
        </div>
      )}
    </div>
  );
}

export default function App(): React.ReactNode {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: JSON.stringify({
        summary: "Welcome! I'm your AI Financial Advisor. I can help you plan savings, analyze expenses, and guide your investment decisions. Ask me anything about your finances.",
        proTip: "Share details about your income and expenses to get personalized, accurate advice tailored to your financial situation.",
      } satisfies AIResponse),
    },
  ]);
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text?: string): Promise<void> {
    const question = text ?? input.trim();
    if (!question) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/ai-chat/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question, userData: USER_DATA }),
      });
      const data = await res.json();

      const reply = JSON.stringify({
        summary: data.summary,
        financialAnalysis: data.financial_analysis,
        monthlyPlan: data.monthly_plan,
        riskLevel: data.risk_assessment?.level,
        actionSteps: data.action_steps,
        proTip: data.pro_tip,
      });
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch {
      const errorResponse: AIResponse = {
        summary: "I'm unable to connect to the server right now. Please check if the backend is running at http://127.0.0.1:8000",
        riskLevel: "high",
        proTip: "Make sure your Django/FastAPI backend is running and CORS is configured to allow localhost requests.",
      };
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: JSON.stringify(errorResponse) },
      ]);
    }

    setLoading(false);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>): void {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { height: 100%; width: 100%; overflow: hidden; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(168,85,247,0.3); border-radius: 99px; }
        @keyframes float1 {
          0%,100% { transform: translate(0,0) scale(1); }
          50% { transform: translate(30px,-40px) scale(1.1); }
        }
        @keyframes float2 {
          0%,100% { transform: translate(0,0) scale(1); }
          50% { transform: translate(-20px,30px) scale(0.95); }
        }
        @keyframes float3 {
          0%,100% { transform: translate(0,0) scale(1); }
          50% { transform: translate(15px,20px) scale(1.05); }
        }
        @keyframes bounce {
          0%,60%,100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-6px); opacity: 1; }
        }
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse-ring {
          0% { box-shadow: 0 0 0 0 rgba(168,85,247,0.4); }
          70% { box-shadow: 0 0 0 16px rgba(168,85,247,0); }
          100% { box-shadow: 0 0 0 0 rgba(168,85,247,0); }
        }
        @keyframes gradShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .preset-card:hover {
          transform: translateY(-2px) scale(1.02) !important;
          border-color: rgba(168,85,247,0.5) !important;
          box-shadow: 0 0 20px rgba(168,85,247,0.2) !important;
        }
        .send-btn:hover {
          transform: scale(1.05);
          box-shadow: 0 0 24px rgba(168,85,247,0.6) !important;
        }
        .send-btn:active { transform: scale(0.97); }
        input:focus { outline: none !important; }
      `}</style>

      <div style={{
        width:"100vw",
        height:"100vh",
        background: "#050507",
        fontFamily: "'DM Sans', sans-serif",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent:"flex-start",
        alignItems: "stretch",
      }}>
        {/* Background blobs */}
        <div style={{
          position: "absolute", top: -100, left: -100, width: 500, height: 500,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)",
          animation: "float1 8s ease-in-out infinite", pointerEvents: "none", zIndex: 0,
        }} />
        <div style={{
          position: "absolute", bottom: -150, right: -80, width: 600, height: 600,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(236,72,153,0.12) 0%, transparent 70%)",
          animation: "float2 10s ease-in-out infinite", pointerEvents: "none", zIndex: 0,
        }} />
        <div style={{
          position: "absolute", top: "40%", right: "10%", width: 300, height: 300,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(167,139,250,0.08) 0%, transparent 70%)",
          animation: "float3 7s ease-in-out infinite", pointerEvents: "none", zIndex: 0,
        }} />

        {/* ── OUTER COLUMN: full width up to 1200px, full height ── */}
        <div style={{
          width: "100%",
          maxWidth: 1200,
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          padding: "0 24px",
          position: "relative",
          zIndex: 1,
          overflow: "visible",
          margin: "0 auto",
          justifyContent:"flex-start"
        }}>

          {/* ── HEADER: compact inline row ── */}
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "12px 4px",
            flexShrink: 0,
          }}>
            <div style={{
              width: 46, height: 46, borderRadius: "50%", flexShrink: 0,
              background: "linear-gradient(135deg, #7c3aed 0%, #db2777 50%, #7c3aed 100%)",
              backgroundSize: "200% 200%",
              animation: "gradShift 4s ease infinite, pulse-ring 2.5s ease-out infinite",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 22,
            }}>
              🤖
            </div>
            <div>
              <h1 style={{
                margin: 0, fontSize: 20, fontWeight: 800, lineHeight: 1.2,
                fontFamily: "'Syne', sans-serif",
                background: "linear-gradient(135deg, #c084fc 0%, #f472b6 50%, #818cf8 100%)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}>
                AI Financial Advisor
              </h1>
              <p style={{ margin: 0, color: "#7c6fa0", fontSize: 12 }}>
                Smart insights for your money decisions
              </p>
            </div>
          </div>

          {/* ── GLASS CARD: flex:1 fills all remaining height ── */}
          <div style={{
            background: "rgba(255,255,255,0.03)",
            backdropFilter: "blur(24px)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 28,
            boxShadow: "0 0 60px rgba(124,58,237,0.08), 0 0 120px rgba(219,39,119,0.04)",
            display: "flex",
            flexDirection: "column",
            flex: 1,
            minHeight: 0,
            marginBottom: 12,
            overflow: "hidden",

          }}>

            {/* ── CHAT SCROLL AREA ── */}
            <div style={{
              flex: 1,
              minHeight: 0,
              overflowY: "auto",
              padding: "24px 28px 16px",
            }}>
              {messages.map((msg, i) => (
                <ChatMessage key={i} msg={msg} />
              ))}
              {loading && (
                <div style={{
                  display: "flex", alignItems: "center", gap: 10,
                  marginBottom: 20, animation: "fadeSlideIn 0.3s ease-out",
                }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: "50%",
                    background: "linear-gradient(135deg, #7c3aed, #db2777)",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
                  }}>🤖</div>
                  <div style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "6px 20px 20px 20px",
                  }}>
                    <TypingDots />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* ── PRESET QUESTIONS: restored 2×2 grid ── */}
            <div style={{
              padding: "10px 28px 12px",
              flexShrink: 0,
              borderTop: "1px solid rgba(255,255,255,0.05)",
            }}>
              <p style={{
                margin: "0 0 8px",
                fontSize: 11, color: "#7c6fa0", letterSpacing: 0.5,
                fontWeight: 500, textTransform: "uppercase",
              }}>
                Quick questions
              </p>
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: 10,
              }}>
                {PRESET_QUESTIONS.map((q) => (
                  <button
                    key={q.label}
                    className="preset-card"
                    onClick={() => void sendMessage(q.label)}
                    disabled={loading}
                    style={{
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: 14,
                      padding: "10px 14px",
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "all 0.22s ease",
                      display: "flex", alignItems: "center", gap: 8,
                    }}
                  >
                    <span style={{ fontSize: 16, flexShrink: 0 }}>{q.icon}</span>
                    <span style={{
                      fontSize: 12, color: "#c4b5fd",
                      fontFamily: "'DM Sans', sans-serif", lineHeight: 1.4,
                    }}>
                      {q.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* ── INPUT ROW ── */}
            <div style={{
              padding: "10px 28px 16px",
              borderTop: "1px solid rgba(255,255,255,0.06)",
              display: "flex", gap: 12, alignItems: "center",
              flexShrink: 0,
            }}>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask your financial question…"
                disabled={loading}
                style={{
                  flex: 1,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 99,
                  padding: "12px 20px",
                  color: "#f0e6ff",
                  fontSize: 14,
                  fontFamily: "'DM Sans', sans-serif",
                  transition: "border-color 0.2s",
                }}
              />
              <button
                className="send-btn"
                onClick={() => void sendMessage()}
                disabled={loading || !input.trim()}
                style={{
                  width: 46, height: 46, borderRadius: "50%", flexShrink: 0,
                  background: "linear-gradient(135deg, #7c3aed, #db2777)",
                  border: "none", cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 18,
                  transition: "all 0.2s ease",
                  boxShadow: "0 0 16px rgba(124,58,237,0.4)",
                  opacity: loading || !input.trim() ? 0.5 : 1,
                }}
              >
                ➤
              </button>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
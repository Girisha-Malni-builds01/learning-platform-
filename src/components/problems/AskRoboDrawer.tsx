"use client";

import React, { useEffect, useState } from "react";
import { Bot, KeyRound, Send, Settings, X } from "lucide-react";

type LlmProvider = "gemini" | "groq";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface AskRoboDrawerProps {
  problemTitle: string;
  problemDescription: string;
  learnerCode: string;
  latestError: string | null;
  fallbackHints: string[];
}

const KEY_STORAGE_PREFIX = "iyaara.byok.";

export function AskRoboDrawer({
  problemTitle,
  problemDescription,
  learnerCode,
  latestError,
  fallbackHints,
}: AskRoboDrawerProps) {
  const [open, setOpen] = useState(false);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [provider, setProvider] = useState<LlmProvider>("gemini");
  const [apiKey, setApiKey] = useState("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hintCursor, setHintCursor] = useState(0);

  useEffect(() => {
    try {
      const savedProv = window.localStorage.getItem(`${KEY_STORAGE_PREFIX}provider`) as LlmProvider | null;
      if (savedProv === "gemini" || savedProv === "groq") setProvider(savedProv);
      const savedKey = window.localStorage.getItem(`${KEY_STORAGE_PREFIX}${savedProv || "gemini"}`) || "";
      setApiKey(savedKey);
    } catch {
      // ignore
    }
  }, []);

  const handleProviderChange = (next: LlmProvider) => {
    setProvider(next);
    try {
      window.localStorage.setItem(`${KEY_STORAGE_PREFIX}provider`, next);
      setApiKey(window.localStorage.getItem(`${KEY_STORAGE_PREFIX}${next}`) || "");
    } catch {
      // ignore
    }
  };

  const handleSaveKey = () => {
    try {
      window.localStorage.setItem(`${KEY_STORAGE_PREFIX}${provider}`, apiKey.trim());
    } catch {
      // ignore
    }
    setShowKeyModal(false);
  };

  const sendPrompt = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: trimmed },
    ];
    setMessages(nextMessages);
    setInput("");

    if (!apiKey.trim()) {
      const hint =
        fallbackHints[hintCursor % Math.max(1, fallbackHints.length)] ||
        "Check your matrix shapes and NumPy broadcasting rules.";
      setHintCursor((c) => c + 1);
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          content: `Socratic Hint (Offline): ${hint}\n\n(Add a free Gemini or Groq API key via the key icon for live contextual tutoring.)`,
        },
      ]);
      return;
    }

    setLoading(true);
    const systemPrompt = [
      "You are Robo, a Socratic robotics tutor. Give concise, targeted hints without spoiling the full code solution.",
      `Problem: ${problemTitle}`,
      `Description: ${problemDescription}`,
      `Learner's Active Code:\n\`\`\`python\n${learnerCode}\n\`\`\``,
      latestError ? `Latest Test Error:\n${latestError}` : "Latest Test Error: None",
    ].join("\n\n");

    try {
      let reply = "";
      if (provider === "gemini") {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
            apiKey.trim()
          )}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents: [{ role: "user", parts: [{ text: trimmed }] }],
            }),
          }
        );
        const data = await res.json();
        reply =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          data?.error?.message ||
          "No response from Gemini.";
      } else {
        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey.trim()}`,
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: trimmed },
            ],
            temperature: 0.3,
          }),
        });
        const data = await res.json();
        reply =
          data?.choices?.[0]?.message?.content ||
          data?.error?.message ||
          "No response from Groq.";
      }

      setMessages([...nextMessages, { role: "assistant", content: reply }]);
    } catch (err) {
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          content: `Request error: ${err instanceof Error ? err.message : String(err)}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="absolute bottom-4 right-4 z-20 flex flex-col items-end">
      {open && (
        <div className="mb-2.5 flex w-80 flex-col overflow-hidden rounded-xl border border-[#22272B] bg-[#121517] shadow-2xl sm:w-96">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#22272B] px-3.5 py-2.5">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#10B981]">
              <Bot className="h-4 w-4" />
              <span>Ask Robo (BYOK)</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowKeyModal((s) => !s)}
                title="BYOK API Key Settings"
                className="rounded p-1 text-[#9CA3AF] hover:bg-[#181C1F] hover:text-[#F3F4F6] cursor-pointer"
              >
                <KeyRound className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded p-1 text-[#6B7280] hover:bg-[#181C1F] hover:text-[#F3F4F6] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* BYOK Key Settings Panel */}
          {showKeyModal ? (
            <div className="space-y-3 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F3F4F6]">
                <Settings className="h-3.5 w-3.5 text-[#10B981]" />
                <span>Bring Your Own Key (Browser Only)</span>
              </div>
              <p className="text-[11px] leading-relaxed text-[#9CA3AF]">
                Your free Gemini or Groq key stays strictly in{" "}
                <code className="font-mono text-[#F3F4F6]">localStorage</code>.
                Requests go directly from your browser.
              </p>

              <div className="flex rounded-lg border border-[#22272B] bg-[#0B0D0E] p-0.5 font-mono text-[11px]">
                {(["gemini", "groq"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleProviderChange(p)}
                    className={`flex-1 rounded-md py-1 capitalize transition-colors cursor-pointer ${
                      provider === p
                        ? "bg-[#181C1F] text-[#10B981]"
                        : "text-[#6B7280] hover:text-[#F3F4F6]"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={`Paste ${provider === "gemini" ? "Gemini" : "Groq"} API key...`}
                className="w-full rounded-lg border border-[#22272B] bg-[#0B0D0E] px-3 py-1.5 font-mono text-xs text-[#F3F4F6] placeholder-[#6B7280] focus:border-[#10B981] focus:outline-none"
              />

              <button
                type="button"
                onClick={handleSaveKey}
                className="w-full rounded-lg bg-[#10B981] py-1.5 text-xs font-semibold text-[#052e1e] hover:bg-[#22C55E] cursor-pointer"
              >
                Save Key Locally
              </button>
            </div>
          ) : (
            <>
              {/* Chat History */}
              <div className="max-h-60 space-y-2.5 overflow-y-auto p-3.5 text-xs">
                {messages.length === 0 ? (
                  <div className="space-y-2 text-[#9CA3AF]">
                    <p>
                      Ask for a Socratic hint on{" "}
                      <span className="font-semibold text-[#F3F4F6]">
                        {problemTitle}
                      </span>
                      . Your code &amp; latest test error are included automatically.
                    </p>
                    <button
                      type="button"
                      onClick={() => void sendPrompt("Give me a hint on what I should check next.")}
                      className="rounded-md border border-[#22272B] bg-[#0B0D0E] px-2.5 py-1 font-mono text-[11px] text-[#10B981] hover:border-[#10B981]/40 cursor-pointer"
                    >
                      &ldquo;Give me a hint&rdquo;
                    </button>
                  </div>
                ) : (
                  messages.map((m, i) => (
                    <div
                      key={i}
                      className={`rounded-lg px-3 py-2 leading-relaxed whitespace-pre-wrap ${
                        m.role === "user"
                          ? "ml-6 bg-[#181C1F] text-[#F3F4F6]"
                          : "mr-4 border border-[#22272B] bg-[#0B0D0E] text-[#9CA3AF]"
                      }`}
                    >
                      {m.content}
                    </div>
                  ))
                )}
                {loading && (
                  <div className="font-mono text-[11px] text-[#10B981]">
                    Thinking...
                  </div>
                )}
              </div>

              {/* Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendPrompt(input);
                }}
                className="flex items-center gap-2 border-t border-[#22272B] bg-[#0B0D0E] p-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Robo for a hint..."
                  className="flex-1 bg-transparent px-2 py-1 text-xs text-[#F3F4F6] placeholder-[#6B7280] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#10B981] text-[#052e1e] hover:bg-[#22C55E] disabled:opacity-40 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/35 bg-[#121517] px-3.5 py-2 text-xs font-medium text-[#F3F4F6] shadow-lg transition-all hover:border-[#10B981] hover:bg-[#181C1F] cursor-pointer"
      >
        <Bot className="h-3.5 w-3.5 text-[#10B981]" />
        <span>Ask Robo</span>
      </button>
    </div>
  );
}

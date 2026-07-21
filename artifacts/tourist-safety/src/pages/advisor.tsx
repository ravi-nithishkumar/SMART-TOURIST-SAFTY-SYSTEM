import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Loader2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "Is Bangkok safe for solo female travelers?",
  "What are the top scams in Paris to avoid?",
  "Emergency contacts I need before visiting Nairobi",
  "Is Kabul safe to visit right now?",
  "Tips for staying safe in Medellín",
];

export default function Advisor() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    if (!text.trim() || streaming) return;

    const userMsg: Message = { role: "user", content: text.trim() };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput("");
    setStreaming(true);

    const assistantMsg: Message = { role: "assistant", content: "" };
    setMessages([...history, assistantMsg]);

    try {
      const resp = await fetch("/api/advisor/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text.trim(),
          history: messages.slice(-10),
        }),
      });

      if (!resp.ok || !resp.body) {
        throw new Error("Failed to connect to AI advisor");
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let fullContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const parsed = JSON.parse(line.slice(6));
            if (parsed.content) {
              fullContent += parsed.content;
              setMessages((prev) => {
                const next = [...prev];
                next[next.length - 1] = { role: "assistant", content: fullContent };
                return next;
              });
            }
            if (parsed.error) {
              setMessages((prev) => {
                const next = [...prev];
                next[next.length - 1] = { role: "assistant", content: `⚠️ ${parsed.error}` };
                return next;
              });
            }
          } catch {}
        }
      }
    } catch (err) {
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = {
          role: "assistant",
          content: "⚠️ Could not reach the AI advisor. Please ensure your OpenAI API key is configured.",
        };
        return next;
      });
    } finally {
      setStreaming(false);
    }
  }

  function handleKey(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] max-h-[820px]">
      <div className="mb-5 flex-shrink-0">
        <h1 className="text-3xl font-serif font-bold text-foreground mb-1 flex items-center gap-2">
          <Bot className="w-7 h-7 text-accent" />
          AI Safety Advisor
        </h1>
        <p className="text-muted-foreground">Ask anything about travel safety, risks, and precautions</p>
      </div>

      <div className="flex-1 overflow-y-auto rounded-xl border border-border bg-card p-4 space-y-4 mb-4">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center gap-6 py-8">
            <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center">
              <Bot className="w-8 h-8 text-accent" />
            </div>
            <div>
              <p className="font-semibold text-foreground mb-1">Consulate AI is ready</p>
              <p className="text-sm text-muted-foreground max-w-xs">
                Your intelligent travel safety companion. Ask about any destination, threat, or precaution.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center max-w-lg">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="text-xs px-3 py-1.5 rounded-full border border-border bg-background hover:bg-accent/10 hover:border-accent/40 transition-colors text-muted-foreground hover:text-foreground flex items-center gap-1"
                >
                  <MapPin className="w-3 h-3" />
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
            <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white text-sm font-semibold ${
              msg.role === "user" ? "bg-primary" : "bg-accent"
            }`}>
              {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            <div className={`max-w-[75%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
              msg.role === "user"
                ? "bg-primary text-primary-foreground rounded-tr-none"
                : "bg-muted text-foreground rounded-tl-none"
            }`}>
              {msg.content || (streaming && i === messages.length - 1 ? (
                <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
              ) : "")}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="flex-shrink-0 flex gap-2 items-end">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask about any destination's safety…"
          rows={1}
          disabled={streaming}
          className="flex-1 resize-none rounded-xl border border-border bg-card px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 disabled:opacity-50 min-h-[48px] max-h-[120px]"
          style={{ fieldSizing: "content" } as React.CSSProperties}
        />
        <Button
          onClick={() => send(input)}
          disabled={!input.trim() || streaming}
          className="h-12 w-12 rounded-xl p-0 bg-accent hover:bg-accent/90 text-accent-foreground flex-shrink-0"
        >
          {streaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  );
}

"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Message, ApiMessage } from "@/types/triage";
import { parseTriageResult, generateId } from "@/lib/utils";
import TriageCard from "./TriageCard";
import TypingIndicator from "./TypingIndicator";

const WELCOME_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  content:
    "Hola. Soy un asistente de orientación médica preliminar.\n\nCuéntame qué síntomas tienes — puedes describirlos con tus propias palabras, como si le contaras a un familiar de confianza.",
  timestamp: new Date(),
};

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const autoResize = useCallback(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 120) + "px";
  }, []);

  const resetChat = useCallback(() => {
    setMessages([{ ...WELCOME_MESSAGE, timestamp: new Date() }]);
    setInput("");
    setTimeout(() => textareaRef.current?.focus(), 100);
  }, []);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: Message = {
      id: generateId(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTimeout(() => {
      if (textareaRef.current) textareaRef.current.style.height = "auto";
    }, 0);
    setLoading(true);

    try {
      const apiMessages: ApiMessage[] = [...messages, userMsg]
        .filter((m) => m.id !== "welcome" || m.role === "assistant")
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error desconocido");

      const { cleanText, result } = parseTriageResult(data.text);

      const botMsg: Message = {
        id: generateId(),
        role: "assistant",
        content: cleanText,
        triageResult: result || undefined,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: "assistant",
          content: "Hubo un error de conexión. Por favor intenta de nuevo en un momento.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  }, [input, loading, messages]);

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", maxWidth: 520, margin: "0 auto", background: "var(--bg)" }}>

      {/* Header */}
      <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border)", background: "var(--surface)", display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--accent-dim)", border: "1px solid var(--accent-border)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
          </svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text)", lineHeight: 1.2 }}>Orientación médica</div>
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>Asistente de triage preliminar · IA</div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button
            onClick={resetChat}
            style={{ fontSize: 11, fontFamily: '"DM Mono", monospace', background: "transparent", border: "1px solid var(--border2)", color: "var(--muted)", padding: "4px 10px", borderRadius: 8, cursor: "pointer", whiteSpace: "nowrap", transition: "border-color 0.15s, color 0.15s" }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--border3)"; e.currentTarget.style.color = "var(--text)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border2)"; e.currentTarget.style.color = "var(--muted)"; }}
          >
            + nueva consulta
          </button>
          <div style={{ fontSize: 10, fontFamily: '"DM Mono", monospace', background: "var(--warn-bg)", color: "var(--warn)", border: "1px solid var(--warn-border)", padding: "3px 9px", borderRadius: 20, whiteSpace: "nowrap" }}>
            No es diagnóstico
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div style={{ background: "rgba(245,158,11,0.05)", borderBottom: "1px solid rgba(245,158,11,0.12)", padding: "7px 20px", fontSize: 11, color: "#9a7416", textAlign: "center", lineHeight: 1.4, flexShrink: 0 }}>
        Siempre consulta con un profesional de salud.
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 16px", display: "flex", flexDirection: "column", gap: 16 }}>
        {messages.map((msg) => (
          <div key={msg.id} style={{ display: "flex", gap: 10, alignItems: "flex-end", flexDirection: msg.role === "user" ? "row-reverse" : "row", animation: "fadeIn 0.2s ease" }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: msg.role === "user" ? "var(--surface2)" : "var(--accent-dim)", border: `1px solid ${msg.role === "user" ? "var(--border2)" : "var(--accent-border)"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 11, fontWeight: 600, color: msg.role === "user" ? "var(--muted)" : "var(--accent)" }}>
              {msg.role === "user" ? "Tú" : "+"}
            </div>
            <div style={{ maxWidth: "78%" }}>
              <div style={{ background: msg.role === "user" ? "var(--surface2)" : "var(--surface)", border: `1px solid ${msg.role === "user" ? "var(--border2)" : "var(--border)"}`, borderRadius: msg.role === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px", padding: "11px 14px", fontSize: 13.5, lineHeight: 1.65, color: "var(--text)", whiteSpace: "pre-wrap" }}>
                {msg.content}
              </div>
              {msg.triageResult && <TriageCard result={msg.triageResult} />}
            </div>
          </div>
        ))}
        {loading && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div style={{ padding: "12px 16px 20px", borderTop: "1px solid var(--border)", background: "var(--surface)", flexShrink: 0 }}>
        <button
          onClick={() => alert("En una emergencia real:\n\n🚨 Llama al 117 (SAMU)\n🏥 Ve a urgencias más cercano\n\nNo esperes — actúa ahora.")}
          style={{ width: "100%", background: "var(--urgent-bg)", border: "1px solid var(--urgent-border)", color: "var(--urgent)", fontFamily: '"DM Sans", sans-serif', fontSize: 12, fontWeight: 600, padding: "8px 12px", borderRadius: 8, cursor: "pointer", marginBottom: 10, letterSpacing: "0.02em", transition: "background 0.15s" }}
        >
          ⚠ EMERGENCIA — Llama al 117 ahora
        </button>
        <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => { setInput(e.target.value); autoResize(); }}
            onKeyDown={handleKey}
            placeholder="Describe tus síntomas..."
            rows={1}
            style={{ flex: 1, background: "var(--surface2)", border: "1px solid var(--border2)", borderRadius: 10, color: "var(--text)", fontFamily: '"DM Sans", sans-serif', fontSize: 13.5, padding: "10px 13px", resize: "none", outline: "none", minHeight: 42, maxHeight: 120, lineHeight: 1.5, transition: "border-color 0.15s" }}
            onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent-border)")}
            onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border2)")}
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            style={{ width: 42, height: 42, borderRadius: 10, background: loading || !input.trim() ? "var(--surface3)" : "var(--accent)", border: "none", cursor: loading || !input.trim() ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background 0.15s", opacity: loading || !input.trim() ? 0.4 : 1 }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0d1117" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
        <p style={{ fontSize: 10, color: "var(--muted)", textAlign: "center", marginTop: 8, lineHeight: 1.4 }}>
          En caso de dolor de pecho, dificultad respiratoria o pérdida de consciencia — llama a emergencias inmediatamente.
        </p>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

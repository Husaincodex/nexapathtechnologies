"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { ArrowRight, CheckCircle2, MessageSquare, Phone, RotateCcw, Send, Sparkles, X } from "lucide-react"
import logo from "@/public/logo.png"
import { useCmsData } from "@/lib/use-cms"
import { cn } from "@/lib/utils"
import type { ChatLinkAction } from "@/lib/ai-chat-engine"

type UiChatMessage = {
  id: string
  role: "user" | "assistant"
  content: string
  actions?: ChatLinkAction[]
  suggestLeadCapture?: boolean
}

export function AiChatWidget() {
  const { data } = useCmsData()
  const aiChat = data.aiChat

  const [open, setOpen] = useState(false)
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [messages, setMessages] = useState<UiChatMessage[]>([])
  const [showLeadForm, setShowLeadForm] = useState(false)

  // Quick inquiry form state (posts to /api/contact)
  const [leadName, setLeadName] = useState("")
  const [leadEmail, setLeadEmail] = useState("")
  const [leadPhone, setLeadPhone] = useState("")
  const [leadMessage, setLeadMessage] = useState("")
  const [leadSending, setLeadSending] = useState(false)
  const [leadFeedback, setLeadFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const initializedRef = useRef(false)

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          content: aiChat.enabled ? aiChat.welcomeMessage : aiChat.offlineMessage,
        },
      ])
    } else {
      setMessages((prev) => {
        if (prev.length === 1 && prev[0].id === "welcome") {
          return [
            {
              id: "welcome",
              role: "assistant",
              content: aiChat.enabled ? aiChat.welcomeMessage : aiChat.offlineMessage,
            },
          ]
        }
        return prev
      })
    }
  }, [aiChat.enabled, aiChat.welcomeMessage, aiChat.offlineMessage])

  useEffect(() => {
    if (!aiChat.enabled || aiChat.autoOpenDelaySeconds <= 0) return
    try {
      if (window.sessionStorage.getItem("nexapath-chat-auto-opened") === "1") return
    } catch {
      // ignore storage errors
    }

    const timer = window.setTimeout(() => {
      setOpen(true)
      try {
        window.sessionStorage.setItem("nexapath-chat-auto-opened", "1")
      } catch {
        // ignore
      }
    }, aiChat.autoOpenDelaySeconds * 1000)

    return () => window.clearTimeout(timer)
  }, [aiChat.enabled, aiChat.autoOpenDelaySeconds])

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages, open, showLeadForm])

  if (!aiChat.enabled && !aiChat.showWhenOffline) {
    return null
  }

  const resetConversation = () => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: aiChat.enabled ? aiChat.welcomeMessage : aiChat.offlineMessage,
      },
    ])
    setShowLeadForm(false)
    setLeadFeedback(null)
  }

  const sendMessageText = async (rawText: string) => {
    const trimmed = rawText.trim()
    if (!trimmed || sending) return

    const userMsg: UiChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    }
    const nextHistory = [...messages, userMsg]
    setMessages(nextHistory)
    setInput("")
    setSending(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory
            .filter((m) => m.id !== "welcome")
            .slice(-10)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      })
      const payload = (await res.json()) as {
        ok?: boolean
        reply?: string
        actions?: ChatLinkAction[]
        suggestLeadCapture?: boolean
        error?: string
      }

      const replyText =
        payload.reply || payload.error || "Please try again or contact us directly at +1 (213) 545-1265."

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: "assistant",
          content: replyText,
          actions: payload.actions,
          suggestLeadCapture: payload.suggestLeadCapture,
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          role: "assistant",
          content:
            "I could not reach the server right now. Please try again or reach our team on +1 (213) 545-1265.",
          actions: [{ label: "Contact Us", href: "/contact" }],
          suggestLeadCapture: aiChat.enableLeadCapture,
        },
      ])
    } finally {
      setSending(false)
    }
  }

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault()
    void sendMessageText(input)
  }

  const handleLeadSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLeadFeedback(null)

    const cleanName = leadName.trim()
    const cleanEmail = leadEmail.trim()
    const cleanPhone = leadPhone.trim()
    const cleanMsg = leadMessage.trim()

    if (cleanName.length < 2) {
      setLeadFeedback({ type: "error", text: "Please enter your name (at least 2 characters)." })
      return
    }
    if (!cleanEmail.includes("@")) {
      setLeadFeedback({ type: "error", text: "Please enter a valid email address." })
      return
    }
    if (cleanPhone.replace(/\D/g, "").length < 10) {
      setLeadFeedback({ type: "error", text: "Please enter a valid phone number (at least 10 digits)." })
      return
    }
    if (cleanMsg.length < 10) {
      setLeadFeedback({ type: "error", text: "Please share a brief message (at least 10 characters)." })
      return
    }

    const nameParts = cleanName.split(/\s+/)
    const firstName = nameParts[0] || cleanName
    const lastName = nameParts.slice(1).join(" ") || "Visitor"

    setLeadSending(true)
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName: lastName.length >= 2 ? lastName : `${lastName}.`,
          email: cleanEmail,
          phone: cleanPhone,
          subject: `AI Chat Inquiry from ${cleanName}`,
          message: cleanMsg,
          preferredContact: "email",
          agreeToTerms: true,
          source: "ai-chat",
        }),
      })
      const payload = (await res.json()) as { message?: string; error?: string }
      if (!res.ok) {
        setLeadFeedback({
          type: "error",
          text: payload.error || "Could not submit inquiry. Please email or call +1 (213) 545-1265.",
        })
        return
      }
      setLeadFeedback({ type: "success", text: "Inquiry sent! Our team will contact you shortly." })
      setLeadName("")
      setLeadEmail("")
      setLeadPhone("")
      setLeadMessage("")
    } catch {
      setLeadFeedback({
        type: "error",
        text: "Network error while sending inquiry. Please try the Contact page.",
      })
    } finally {
      setLeadSending(false)
    }
  }

  const alignRight = aiChat.position !== "bottom-left"
  const showStarterChips = aiChat.enabled && aiChat.showQuickPrompts && aiChat.quickPrompts.length > 0 && messages.length <= 2

  return (
    <div
      className={cn(
        "fixed bottom-4 sm:bottom-5 z-[90] flex flex-col gap-3 max-w-[calc(100vw-1.5rem)]",
        alignRight ? "right-3 sm:right-6 items-end" : "left-3 sm:left-6 items-start",
      )}
    >
      {/* Expanded Chat Window */}
      {open && (
        <div
          role="dialog"
          aria-label={`${aiChat.assistantName} chat window`}
          className="w-[calc(100vw-1.5rem)] sm:w-[390px] max-w-[390px] max-h-[min(78dvh,560px)] flex flex-col rounded-2xl sm:rounded-3xl overflow-hidden bg-white dark:bg-[#061820] border border-teal-200/80 dark:border-teal-400/25 shadow-2xl shadow-brand-950/25"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-brand-950 via-teal-800 to-cyan-700 px-4 py-3.5 text-white flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative shrink-0">
                <img
                  src={logo.src}
                  alt="Nexapath Technologies Logo"
                  width={40}
                  height={40}
                  decoding="async"
                  className="w-10 h-10 rounded-xl object-cover ring-2 ring-cyan-300/40 shadow-sm bg-brand-950"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-brand-950",
                    aiChat.enabled ? "bg-emerald-400" : "bg-amber-400",
                  )}
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm truncate">{aiChat.assistantName}</span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                      aiChat.enabled ? "bg-emerald-400/20 text-emerald-200" : "bg-amber-400/20 text-amber-200",
                    )}
                  >
                    {aiChat.enabled ? "Online" : "Offline"}
                  </span>
                </div>
                <p className="text-[11px] text-teal-100/85 truncate">{aiChat.assistantTagline}</p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {aiChat.allowClearChat && (
                <button
                  type="button"
                  onClick={resetConversation}
                  title="New conversation"
                  aria-label="Reset chat conversation"
                  className="p-1.5 rounded-full hover:bg-white/15 text-white/85 hover:text-white transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI chat"
                className="p-1.5 rounded-full hover:bg-white/15 text-white/85 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Offline Notice Banner */}
          {!aiChat.enabled && (
            <div className="px-4 py-2 bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200/80 dark:border-amber-500/25 text-[11px] text-amber-800 dark:text-amber-200 flex items-center justify-between gap-2 shrink-0">
              <span>Live AI replies are currently paused.</span>
              <a
                href="tel:+12135451265"
                className="inline-flex items-center gap-1 font-semibold underline shrink-0"
              >
                <Phone className="w-3 h-3" />
                Call Team
              </a>
            </div>
          )}

          {/* Message Feed */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-slate-50/70 dark:bg-[#040E14]">
            {messages.map((msg) => {
              const isUser = msg.role === "user"
              return (
                <div
                  key={msg.id}
                  className={cn("flex items-end gap-2", isUser ? "justify-end" : "justify-start")}
                >
                  {!isUser && (
                    <img
                      src={logo.src}
                      alt={aiChat.assistantName}
                      className="w-7 h-7 rounded-lg object-cover border border-teal-200 dark:border-white/15 shrink-0 mb-0.5"
                    />
                  )}
                  <div className={cn("max-w-[82%] space-y-2", isUser ? "items-end" : "items-start")}>
                    <div
                      className={cn(
                        "rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line shadow-sm",
                        isUser
                          ? "bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white rounded-br-md"
                          : "bg-white dark:bg-brand-900/75 text-slate-700 dark:text-slate-100 border border-slate-200/90 dark:border-white/10 rounded-bl-md",
                      )}
                    >
                      {msg.content}
                    </div>

                    {!isUser && (msg.actions?.length || msg.suggestLeadCapture) && (
                      <div className="flex flex-wrap gap-1.5">
                        {msg.actions?.map((act) => (
                          <Link
                            key={`${msg.id}-${act.href}-${act.label}`}
                            href={act.href}
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1 rounded-full bg-teal-100 hover:bg-teal-200 dark:bg-white/10 dark:hover:bg-white/15 text-teal-800 dark:text-cyan-200 px-2.5 py-1 text-[11px] font-semibold transition-colors"
                          >
                            {act.label}
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        ))}
                        {msg.suggestLeadCapture && aiChat.enableLeadCapture && !showLeadForm && (
                          <button
                            type="button"
                            onClick={() => setShowLeadForm(true)}
                            className="inline-flex items-center gap-1 rounded-full bg-amber-100 hover:bg-amber-200 dark:bg-amber-500/20 dark:hover:bg-amber-500/30 text-amber-800 dark:text-amber-200 px-2.5 py-1 text-[11px] font-semibold transition-colors"
                          >
                            Send Inquiry Here
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}

            {sending && (
              <div className="flex items-end gap-2">
                <img
                  src={logo.src}
                  alt={aiChat.assistantName}
                  width={28}
                  height={28}
                  decoding="async"
                  className="w-7 h-7 rounded-lg object-cover border border-teal-200 dark:border-white/15 shrink-0"
                />
                <div className="rounded-2xl rounded-bl-md bg-white dark:bg-brand-900/75 border border-slate-200 dark:border-white/10 px-3.5 py-2.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-bounce [animation-delay:-0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-bounce [animation-delay:-0.1s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce" />
                </div>
              </div>
            )}

            {/* Starter Quick Prompts */}
            {showStarterChips && (
              <div className="pt-1 space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-teal-500" />
                  Suggested Questions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {aiChat.quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={sending}
                      onClick={() => sendMessageText(prompt)}
                      className="text-left rounded-full border border-teal-200 dark:border-white/15 bg-white dark:bg-brand-950/80 hover:border-teal-500 hover:bg-teal-50 dark:hover:bg-white/10 px-3 py-1 text-[11px] font-medium text-brand-950 dark:text-teal-100 transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Inquiry Card (available when enabled or offline) */}
            {aiChat.enableLeadCapture && (showLeadForm || !aiChat.enabled) && (
              <form
                onSubmit={handleLeadSubmit}
                className="rounded-2xl bg-white dark:bg-brand-950 border border-teal-200 dark:border-white/15 p-3.5 space-y-2.5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-brand-950 dark:text-white flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-teal-600 dark:text-cyan-400" />
                    Send Direct Message
                  </span>
                  {aiChat.enabled && (
                    <button
                      type="button"
                      onClick={() => setShowLeadForm(false)}
                      className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      Hide
                    </button>
                  )}
                </div>

                {leadFeedback && (
                  <div
                    className={cn(
                      "rounded-xl px-2.5 py-2 text-[11px] flex items-start gap-1.5",
                      leadFeedback.type === "success"
                        ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300"
                        : "bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300",
                    )}
                  >
                    {leadFeedback.type === "success" && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />}
                    <span>{leadFeedback.text}</span>
                  </div>
                )}

                <input
                  type="text"
                  required
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Your full name *"
                  className="w-full h-8 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-brand-900/50 px-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="email"
                    required
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    placeholder="Email *"
                    className="w-full h-9 sm:h-8 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-brand-900/50 px-2.5 text-sm sm:text-xs focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                  <input
                    type="tel"
                    required
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    placeholder="Phone *"
                    className="w-full h-9 sm:h-8 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-brand-900/50 px-2.5 text-sm sm:text-xs focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  value={leadMessage}
                  onChange={(e) => setLeadMessage(e.target.value)}
                  placeholder="Tell us about your project or question... *"
                  className="w-full rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-brand-900/50 px-2.5 py-1.5 text-sm sm:text-xs focus:outline-none focus:ring-1 focus:ring-teal-500 resize-none"
                />
                <button
                  type="submit"
                  disabled={leadSending}
                  className="w-full h-9 sm:h-8 rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white text-xs font-semibold hover:opacity-95 disabled:opacity-60 transition-opacity"
                >
                  {leadSending ? "Sending..." : "Send to Nexapath Team"}
                </button>
              </form>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Footer Input */}
          {aiChat.enabled ? (
            <form
              onSubmit={handleChatSubmit}
              className="p-2.5 sm:p-3 bg-white dark:bg-[#061820] border-t border-slate-200 dark:border-white/10 flex items-center gap-1.5 sm:gap-2 shrink-0"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Ask ${aiChat.assistantName}...`}
                aria-label="Message Nexapath AI"
                className="flex-1 min-w-0 h-9 rounded-full border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-brand-900/50 px-3.5 text-sm sm:text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/60"
              />
              {aiChat.enableLeadCapture && !showLeadForm && (
                <button
                  type="button"
                  onClick={() => setShowLeadForm(true)}
                  title="Send direct inquiry"
                  aria-label="Open inquiry form"
                  className="h-9 px-2.5 rounded-full border border-teal-200 dark:border-white/15 text-teal-700 dark:text-cyan-300 hover:bg-teal-50 dark:hover:bg-white/10 text-[11px] font-semibold shrink-0 transition-colors"
                >
                  Quote
                </button>
              )}
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="w-9 h-9 rounded-full bg-gradient-to-r from-brand-900 via-teal-700 to-cyan-600 text-white flex items-center justify-center shrink-0 hover:opacity-95 disabled:opacity-45 transition-opacity shadow-sm"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <div className="px-4 py-2.5 bg-white dark:bg-[#061820] border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
              <span>Chat is offline</span>
              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className="font-semibold text-teal-700 dark:text-cyan-300 hover:underline inline-flex items-center gap-1"
              >
                Open Contact Page
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Floating Launcher Button with Nexapath Logo */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? `Close ${aiChat.assistantName}` : `Chat with ${aiChat.assistantName}`}
        className="group relative inline-flex items-center gap-2 sm:gap-2.5 rounded-full pl-1 pr-3 py-1 sm:pl-1.5 sm:pr-4 sm:py-1.5 bg-brand-950 dark:bg-brand-900 text-white border border-teal-400/35 shadow-xl shadow-teal-950/30 hover:scale-[1.03] active:scale-[0.98] transition-all duration-200"
      >
        <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full p-[2px] bg-gradient-to-br from-teal-500 via-cyan-400 to-amber-400 shrink-0">
          <img
            src={logo.src}
            alt="Nexapath AI"
            width={40}
            height={40}
            loading="lazy"
            decoding="async"
            className="w-full h-full rounded-full object-cover bg-brand-950"
          />
          <span
            aria-hidden="true"
            className={cn(
              "absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border-2 border-brand-950",
              aiChat.enabled ? "bg-emerald-400" : "bg-amber-400",
            )}
          />
        </div>
        <div className="text-left leading-tight">
          <div className="text-[11px] sm:text-xs font-bold tracking-tight flex items-center gap-1.5">
            <span>{aiChat.assistantName}</span>
            <span
              className={cn(
                "w-1.5 h-1.5 rounded-full",
                aiChat.enabled ? "bg-emerald-400" : "bg-amber-400",
              )}
            />
          </div>
          <div className="text-[10px] text-teal-200/85">
            {aiChat.enabled ? "Online · Ask AI" : "Offline · Message Us"}
          </div>
        </div>
      </button>
    </div>
  )
}

"use client";

import { useEffect, useRef, useState } from "react";
import { respondToMessage, type ChatbotIntent } from "@/lib/responder";

type Message = {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
  intent?: ChatbotIntent;
};

const initialMessage: Message = {
  id: "welcome",
  sender: "bot",
  text: "Welcome to BrightHome Services! I’m here to answer questions, share pricing, and help you schedule a visit.",
  timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  intent: "greeting",
};

const quickPrompts = [
  "What services do you offer?",
  "Can I get a quote?",
  "Book an appointment",
  "Do you work on weekends?",
];

const generateId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([initialMessage]);
  const [input, setInput] = useState("");
  const [followups, setFollowups] = useState<string[]>(quickPrompts);
  const [isThinking, setIsThinking] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;

    const sanitized = text.trim();
    const userMessage: Message = {
      id: generateId(),
      sender: "user",
      text: sanitized,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsThinking(true);

    const { response, followups: nextFollowups, intent } = respondToMessage(
      sanitized,
    );

    setTimeout(() => {
      const botReply: Message = {
        id: generateId(),
        sender: "bot",
        text: response,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        intent,
      };

      setMessages((prev) => [...prev, botReply]);
      setFollowups(nextFollowups);
      setIsThinking(false);
    }, 600);
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-slate-100">
      <header className="border-b border-white/10 bg-white/5 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-10 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.4em] text-blue-300">
              BrightHome Services
            </p>
            <h1 className="mt-2 text-3xl font-semibold md:text-4xl">
              Local service concierge on standby
            </h1>
            <p className="mt-4 max-w-2xl text-sm text-slate-200/80 md:text-base">
              Ask anything about heating and cooling, pricing, or book an
              appointment in seconds. I talk directly to our dispatch board so
              you don’t have to wait on hold.
            </p>
          </div>
          <div className="rounded-2xl border border-blue-500/40 bg-gradient-to-br from-blue-500/20 to-indigo-500/10 p-5 text-sm shadow-lg shadow-blue-900/30 md:w-80">
            <p className="font-medium text-blue-100">Today&apos;s Highlights</p>
            <ul className="mt-3 space-y-2 text-blue-100/80">
              <li>• Same-day tune-ups after 1:30pm</li>
              <li>• Free smart thermostat with annual plan</li>
              <li>• Emergency team on-call within 10 minutes</li>
            </ul>
          </div>
        </div>
      </header>

      <main className="flex flex-1 justify-center px-4 py-10">
        <div className="flex w-full max-w-5xl flex-col gap-6 md:grid md:grid-cols-5">
          <section className="order-2 flex flex-col rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur transition md:order-none md:col-span-3">
            <div className="flex items-center justify-between pb-6">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-blue-300">
                  Concierge
                </p>
                <h2 className="text-xl font-semibold text-white">
                  Chat with BrightBot
                </h2>
              </div>
              <div className="flex items-center gap-2 text-xs text-emerald-300">
                <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-emerald-300" />
                Available
              </div>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto rounded-2xl border border-white/5 bg-slate-950/60 p-4">
              {messages.map((message) => (
                <article
                  key={message.id}
                  className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-lg ${
                      message.sender === "user"
                        ? "rounded-br-md bg-blue-500 text-white shadow-blue-900/40"
                        : "rounded-bl-md bg-slate-800 text-slate-100 shadow-slate-900/40"
                    }`}
                  >
                    <p>{message.text}</p>
                    <p className="mt-2 text-[0.68rem] uppercase tracking-[0.2em] text-white/60">
                      {message.timestamp}
                    </p>
                  </div>
                </article>
              ))}
              {isThinking && (
                <article className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-md bg-slate-800 px-4 py-3 text-sm shadow-slate-900/40">
                    <div className="flex items-center gap-2 text-slate-200/80">
                      <span className="inline-flex h-2.5 w-2.5 animate-ping rounded-full bg-blue-400" />
                      Typing a reply…
                    </div>
                  </div>
                </article>
              )}
              <div ref={chatEndRef} />
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage(input);
              }}
              className="mt-4 flex items-end gap-3 rounded-2xl border border-white/5 bg-slate-950/60 p-4"
            >
              <div className="relative flex-1">
                <textarea
                  rows={2}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Ask about pricing, availability, or anything BrightHome can help with…"
                  className="w-full resize-none rounded-xl border border-white/5 bg-slate-900/70 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/30"
                />
              </div>
              <button
                type="submit"
                className="inline-flex min-w-[110px] items-center justify-center rounded-xl bg-blue-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-900/40 transition hover:bg-blue-400 hover:shadow-blue-800/40 disabled:cursor-not-allowed disabled:bg-blue-500/60"
                disabled={!input.trim() || isThinking}
              >
                Send
              </button>
            </form>
            <div className="mt-3 flex flex-wrap gap-2">
              {followups.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="rounded-full border border-blue-400/40 bg-blue-500/10 px-4 py-2 text-xs font-medium text-blue-100 transition hover:border-blue-300 hover:bg-blue-500/20"
                  type="button"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </section>

          <aside className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur md:col-span-2">
            <div>
              <h3 className="text-sm uppercase tracking-[0.3em] text-blue-300">
                Why people chat
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-100/80">
                <li className="rounded-2xl border border-white/5 bg-slate-950/50 p-4">
                  <p className="font-semibold text-white">Immediate answers</p>
                  <p className="mt-1 text-xs text-slate-400">
                    No call queues. Get verified info on services, pricing, and
                    availability 24/7.
                  </p>
                </li>
                <li className="rounded-2xl border border-white/5 bg-slate-950/50 p-4">
                  <p className="font-semibold text-white">Real scheduling</p>
                  <p className="mt-1 text-xs text-slate-400">
                    BrightBot submits bookings directly to our technicians and
                    confirms by text or email.
                  </p>
                </li>
                <li className="rounded-2xl border border-white/5 bg-slate-950/50 p-4">
                  <p className="font-semibold text-white">Local experts</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Operated out of Riverdale with vetted specialists for
                    heating and cooling systems.
                  </p>
                </li>
              </ul>
            </div>

            <div className="mt-2 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-5 text-sm shadow-lg shadow-emerald-900/30">
              <p className="text-xs uppercase tracking-[0.3em] text-emerald-200">
                Need urgent help?
              </p>
              <p className="mt-2 text-lg font-semibold text-white">
                Call (555) 018-4472 now
              </p>
              <p className="mt-2 text-xs text-emerald-100/80">
                Our emergency crew responds in under 10 minutes. Share your
                location in chat so BrightBot can create a dispatch ticket.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4 text-xs text-slate-300">
              <p className="font-semibold text-white">Trusted by neighbors</p>
              <p className="mt-2">
                “The chat booked a same-day repair without any phone calls.
                BrightHome showed up on time and fixed our AC fast.” — Renee,
                Maplewood
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

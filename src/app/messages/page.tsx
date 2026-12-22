"use client";

import { useEffect, useState } from "react";
import { Message } from "@/lib/types";
import { MarketplaceService } from "@/lib/data/marketplace-service";
import { timeAgo } from "@/lib/utils";
import { useAuth } from "@/components/auth/AuthProvider";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { checkActionCooldown, sanitizeText } from "@/lib/security";
import { Send, ArrowLeft, PhoneCall, ShieldCheck, AlertCircle } from "lucide-react";
import Link from "next/link";

function MessagesContent() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeSenderId = user?.id || "seller-1";
  const activeReceiverId = activeSenderId === "seller-1" ? "buyer-1" : "seller-1";

  const loadMessages = async () => {
    const list = await MarketplaceService.getMessages();
    setMessages(list);
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleaned = sanitizeText(inputText, 2000);
    if (!cleaned) return;

    const waitSeconds = checkActionCooldown("chat_message", 2000);
    if (waitSeconds > 0) {
      setErrorMsg(`Maghintay ng ${waitSeconds}s bago magpadala ulit.`);
      return;
    }

    setSending(true);
    try {
      await MarketplaceService.sendMessage(
        "b001",
        cleaned,
        activeSenderId,
        activeReceiverId
      );
      setInputText("");
      await loadMessages();
    } catch (err) {
      console.error(err);
      setErrorMsg("Hindi naipadala ang mensahe. Subukan muli.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] py-6 sm:py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <Link
            href={user?.role === "buyer" ? "/" : "/dashboard"}
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors duration-150"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{user?.role === "buyer" ? "Bumalik sa Home" : "Bumalik sa Dashboard"}</span>
          </Link>
          <span className="text-xs font-medium text-slate-500">
            Direktang Mensahe &middot; Villareal, Samar
          </span>
        </div>

        {/* Anti-Scam Strip inside Chat */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start sm:items-center justify-between gap-3 text-xs text-amber-950">
          <div className="flex items-start sm:items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>Paalala sa Kaligtasan:</strong> Huwag magpadala ng online downpayment bago makita nang personal ang baboy sa kulungan.
            </span>
          </div>
          <Link
            href="/safety"
            className="font-semibold text-amber-900 underline underline-offset-2 shrink-0"
          >
            Gabay
          </Link>
        </div>

        {/* Conversation Surface */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col h-[calc(100dvh-18rem)] min-h-[380px] sm:min-h-[480px] max-h-[680px]">
          <div className="px-4 sm:px-5 py-3.5 sm:py-4 bg-white border-b border-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-800 shrink-0">
                R
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                  Rolando Reyes
                </h1>
                <p className="text-xs text-slate-500 truncate">
                  Inquiry ukol sa{" "}
                  <span className="font-medium text-slate-700">
                    Landrace Piglets (Brgy. Central, Villareal)
                  </span>
                </p>
              </div>
            </div>

            <a
              href="tel:09157890123"
              aria-label="Tawagan si Rolando Reyes"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs sm:text-sm font-semibold text-slate-800 transition-colors duration-150 shrink-0"
            >
              <PhoneCall className="w-4 h-4 text-brand-700" aria-hidden="true" />
              <span className="hidden sm:inline">Tawagan</span>
            </a>
          </div>

          <div className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-4 bg-[#FAFAFA]">
            {messages.map((m) => {
              const isMe = m.sender_id === activeSenderId;
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-md px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                      isMe
                        ? "bg-brand-700 text-white rounded-br-sm"
                        : "bg-white text-slate-900 border border-slate-200 rounded-bl-sm"
                    }`}
                  >
                    <p
                      className={`font-semibold text-[11px] mb-1 ${
                        isMe ? "text-emerald-100" : "text-slate-500"
                      }`}
                    >
                      {isMe ? `Ako (${user?.full_name || "User"})` : m.sender?.full_name || "Buyer"}
                    </p>
                    <p className="break-words">{m.content}</p>
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1 px-1 tabular-nums">
                    {timeAgo(m.created_at)}
                  </span>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleSend}
            className="p-4 bg-white border-t border-slate-200 space-y-2"
          >
            {errorMsg && (
              <p className="text-xs text-rose-700 flex items-center gap-1.5 font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errorMsg}</span>
              </p>
            )}
            <div className="flex items-center gap-2">
              <input
                type="text"
                maxLength={2000}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="I-type ang iyong tugon..."
                aria-label="Mensahe"
                className="flex-1 min-w-0 h-11 text-sm px-3.5 sm:px-4 bg-[#FAFAFA] focus:bg-white border border-slate-200 rounded-lg focus:border-brand-700 focus:ring-0 text-slate-900 placeholder:text-slate-400 transition-colors duration-150"
              />
              <button
                type="submit"
                disabled={sending || !inputText.trim()}
                aria-label="Ipadala ang mensahe"
                className="min-h-[44px] min-w-[44px] px-3.5 sm:px-5 bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm rounded-lg inline-flex items-center justify-center gap-2 transition-colors duration-150 disabled:opacity-50 shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Ipadala</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <RouteGuard allowedRoles={["buyer", "seller", "admin"]}>
      <MessagesContent />
    </RouteGuard>
  );
}

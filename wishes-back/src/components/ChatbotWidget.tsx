import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, X, MessageCircle, AlertCircle } from 'lucide-react';
import { ActiveView } from '../types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface ChatbotWidgetProps {
  activeView: ActiveView;
}

const VIEW_QUICK_PROMPTS: Record<ActiveView, string[]> = {
  main: [
    'ما هي الأمنيات العاجلة المتاحة الآن؟',
    'كيف أساهم في تحقيق أمنية يتيم؟',
    'أين تظهر رسومات الشكر من الأطفال؟',
  ],
  donor: [
    'كيف أتحقق من بريدي الإلكتروني بكود التحقق؟',
    'ما فائدة رقم الهاتف الإضافي؟',
    'ما الفرق بين التبرع المالي والتوصيل للجمعية؟',
  ],
  admin: [
    'لخص لي إجمالي التبرعات والأمنيات المحققة',
    'كيف أربط رسمة شكر بمتبرع في لوحة الشكر؟',
    'كيف أضيف أمنية مستعجلة جديدة؟',
  ],
};

const VIEW_LABELS: Record<ActiveView, string> = {
  main: 'مرشد الزوار · استكشاف الأمنيات',
  donor: 'مساعد العطاء · خطوات تحقيق الأمنية',
  admin: 'مساعد الإشراف · المتابعة والتقارير',
};

export const ChatbotWidget: React.FC<ChatbotWidgetProps> = ({
  activeView,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'أهلاً بك في منصة wishes! يسعدني الإجابة عن استفساراتك حول أمنيات الأطفال أو خطوات المساهمة وتقديم العطاء.',
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    setErrorMsg(null);
    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          activeView,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || 'حدث خطأ أثناء التواصل مع المساعد الذكي.');
        setIsLoading(false);
        return;
      }

      const assistantMessage: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      setErrorMsg('تعذر الوصول إلى الخادم. يرجى التحقق من الاتصال والمحاولة مجدداً.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const quickPrompts = VIEW_QUICK_PROMPTS[activeView];

  return (
    <div className="fixed bottom-5 left-5 z-40">
      {isOpen ? (
        <div
          className="flex h-[500px] max-h-[80vh] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-xl border border-[#E7DEC9] bg-white shadow-2xl"
          role="dialog"
          aria-label="المساعد الذكي لمنصة wishes"
        >
          <div className="flex items-center justify-between border-b border-[#E7DEC9] bg-[#B45309] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                <Bot className="h-4 w-4 text-[#FEF3C7]" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold leading-tight">
                  مساعد wishes الذكي
                </h3>
                <p className="text-[11px] text-[#FDE68A]">{VIEW_LABELS[activeView]}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="إغلاق المحادثة"
              className="rounded-lg p-1 text-white/85 transition-colors hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#FDFBF7] p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#D97706] text-white'
                      : 'border border-[#E7DEC9] bg-white text-[#292524]'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-end">
                <div className="rounded-xl border border-[#E7DEC9] bg-white px-3.5 py-2.5 text-xs text-[#78716C]">
                  جاري كتابة الإجابة...
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="flex items-start gap-2 rounded-lg border border-[#F2C6BB] bg-[#FDF2EE] p-3 text-xs text-[#9A3412]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-[#F2EAE0] bg-white px-3 py-2">
            <p className="mb-1.5 text-[11px] font-semibold text-[#78716C]">
              أسئلة مقترحة:
            </p>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  disabled={isLoading}
                  className="shrink-0 whitespace-nowrap rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-2.5 py-1 text-xs text-[#292524] transition-colors hover:border-[#D97706] hover:bg-[#FEF7EC] disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#E7DEC9] bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اكتب سؤالك هنا..."
              disabled={isLoading}
              className="flex-1 rounded-lg border border-[#DDD2BE] bg-[#FDFBF7] px-3 py-2 text-sm text-[#292524] placeholder-[#A8A29E] focus:border-[#D97706] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="إرسال"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#D97706] text-white transition-colors hover:bg-[#B45309] disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-2.5 rounded-xl border border-[#B45309] bg-[#D97706] px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#B45309] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309]"
        >
          <MessageCircle className="h-5 w-5 text-[#FEF3C7]" />
          <span className="whitespace-nowrap">مساعد wishes الذكي</span>
        </button>
      )}
    </div>
  );
};

import { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Send, MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type ChatMessage = { id: string; role: "user" | "assistant"; content: string };

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "m1", role: "assistant", content: "Hi! Ask me about styling, outfits, or how to use the app." },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text) return;
    if (sending) return;
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: "user", content: text };
    setMessages((m) => [...m, userMsg]);
    setInput("");

    try {
      setSending(true);
      // Keep the conversation concise for the backend
      const convo = messages.concat(userMsg).slice(-12).map(({ role, content }) => ({ role, content }));

      // Show a temporary typing indicator
      const typingId = crypto.randomUUID();
      setMessages((m) => [...m, { id: typingId, role: "assistant", content: "…" }]);

      const { data, error } = await supabase.functions.invoke("chatbot", {
        body: { messages: convo },
      });

      if (error || !data?.content) {
        const { data: retryData } = await supabase.functions.invoke("chatbot", { body: { messages: convo } });
        const contentRetry: string = retryData?.content || "Sorry, I couldn't generate a reply.";
        setMessages((m) => m.map(msg => msg.id === typingId ? { id: typingId, role: "assistant", content: contentRetry } : msg));
      } else {
        const content: string = data.content;
        setMessages((m) => m.map(msg => msg.id === typingId ? { id: typingId, role: "assistant", content } : msg));
      }
    } catch (e: any) {
      const errorText = typeof e?.message === "string" ? e.message : "Sorry, something went wrong.";
      setMessages((m) => m.map(msg => msg.content === "…" && msg.role === "assistant" ? { ...msg, content: errorText } : msg));
    }
    finally {
      setSending(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send();
    }
  };

  return (
    <>
      <button
        aria-label="Open Chatbot"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-50 inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg hover:scale-[1.03] transition-transform"
      >
        <MessageCircle className="w-6 h-6" />
      </button>

      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-[min(92vw,380px)]">
          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle>Style Assistant</CardTitle>
            </CardHeader>
            <CardContent>
              <div ref={listRef} className="mb-3 max-h-64 overflow-y-auto space-y-2 pr-1">
                {messages.map((m) => (
                  <div key={m.id} className={m.role === "user" ? "text-right" : "text-left"}>
                    <div className={`inline-block rounded-lg px-3 py-2 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
                      {m.content}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-end gap-2">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder="Ask about outfits, colors, occasions..."
                  className="min-h-[44px]"
                />
                <Button onClick={send} size="icon" disabled={sending}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
};

export default Chatbot;



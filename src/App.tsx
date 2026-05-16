import { useState, useRef, useEffect } from "react";
import { Camera, Send, ShoppingBag, Sparkles, User, Image as ImageIcon, X, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Markdown from "react-markdown";

interface Message {
  role: "user" | "model";
  text: string;
  image?: string;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      text: "Hello darling! ✨ I'm StyleMe AI, your personal wardrobe assistant. Upload a photo of a clothing item or tell me what's in your closet, and I'll help you style a breathtaking look! 💃 👕",
    },
  ]);
  const [input, setInput] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async () => {
    if (!input.trim() && !selectedImage) return;

    const userMessage: Message = {
      role: "user",
      text: input,
      image: selectedImage || undefined,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setSelectedImage(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage.text,
          image: userMessage.image,
          history: messages.map(m => ({ role: m.role, text: m.text })),
        }),
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setMessages((prev) => [...prev, { role: "model", text: data.text }]);
    } catch (error) {
      console.error("Chat Error:", error);
      setMessages((prev) => [
        ...prev,
        { role: "model", text: "Oh dear, I seem to have tripped on my hem! 👠 Could you try sending that again?" },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto bg-white border-x border-brand-ink/10 shadow-2xl relative overflow-hidden">
      {/* Header */}
      <header className="p-6 border-b border-brand-ink/10 flex items-center justify-between bg-white z-10">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-brand-ink text-white rounded-full flex items-center justify-center">
            <Sparkles size={20} />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold tracking-tight">StyleMe AI</h1>
            <p className="text-[10px] uppercase tracking-widest text-brand-ink/50 font-semibold">Haute Couture Personal Assistant</p>
          </div>
        </div>
        <button className="p-2 hover:bg-brand-bg rounded-full transition-colors text-brand-ink/60">
          <ShoppingBag size={20} />
        </button>
      </header>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className={`max-w-[85%] flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
                <div className="flex items-center gap-2 mb-1 text-[10px] font-bold uppercase tracking-wider text-brand-ink/40">
                  {msg.role === "user" ? (
                    <>You <User size={10} /></>
                  ) : (
                    <><Sparkles size={10} /> StyleMe AI</>
                  )}
                </div>
                
                <div className={`p-4 rounded-2xl shadow-sm ${
                  msg.role === "user" 
                    ? "bg-brand-ink text-white rounded-tr-none" 
                    : "bg-brand-bg text-brand-ink rounded-tl-none border border-brand-ink/5"
                }`}>
                  {msg.image && (
                    <img 
                      src={msg.image} 
                      alt="Uploaded item" 
                      className="w-full max-w-sm rounded-lg mb-3 object-cover aspect-square"
                    />
                  )}
                  <div className="markdown-body prose prose-sm max-w-none">
                    <Markdown>{msg.text}</Markdown>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="bg-brand-bg p-4 rounded-2xl rounded-tl-none border border-brand-ink/5 flex items-center gap-3">
              <Loader2 className="animate-spin text-brand-ink/30" size={18} />
              <span className="text-xs italic text-brand-ink/50">Browsing high-fashion archives...</span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-brand-ink/10">
        <AnimatePresence>
          {selectedImage && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="relative mb-3 inline-block"
            >
              <img src={selectedImage} alt="Preview" className="h-20 w-20 object-cover rounded-xl border border-brand-ink/10" />
              <button 
                onClick={() => setSelectedImage(null)}
                className="absolute -top-2 -right-2 p-1 bg-brand-ink text-white rounded-full shadow-lg"
              >
                <X size={12} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2 bg-brand-bg p-2 rounded-2xl border border-brand-ink/5">
          <input
            type="file"
            accept="image/*"
            hidden
            ref={fileInputRef}
            onChange={handleImageUpload}
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-3 text-brand-ink/60 hover:text-brand-ink transition-colors"
          >
            <ImageIcon size={20} />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSend()}
            placeholder="Describe your outfit or ask for tips..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 px-1"
          />
          <button 
            onClick={handleSend}
            disabled={(!input.trim() && !selectedImage) || isLoading}
            className={`p-3 rounded-xl transition-all ${
              (input.trim() || selectedImage) && !isLoading
                ? "bg-brand-ink text-white scale-100 hover:scale-105 active:scale-95" 
                : "bg-brand-ink/10 text-brand-ink/20 scale-95"
            }`}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

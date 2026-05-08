import React, { useState, useRef, useEffect } from 'react';
import { Send, MoreVertical, Paperclip, Smile, Camera, Mic, CheckCheck, ArrowLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getChatResponse } from '../services/geminiService';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: string;
}

export default function ChatContainer() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('Hola María. Vi el\nanuncio y quiero recibir\nel Pack de Actividades\nBíblicas Free.');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lastActivityRef = useRef<number>(Date.now());
  const nudgeTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Follow-up logic
  useEffect(() => {
    const checkNudge = () => {
      const now = Date.now();
      const diff = now - lastActivityRef.current;
      
      // If 60 seconds passed since last activity AND last message was from bot (waiting for user)
      if (diff >= 60000 && messages.length > 0 && messages[messages.length - 1].sender === 'bot' && !isTyping) {
        const nudges = [
          "¿Aún estás por aquí? Me preocupé si la conexión cayó, pues lo que tengo para mostrarte puede realmente cambiar la rutina de tu familia. 🙏",
          "¡Hola! Tuve una idea extra para ayudarte con los niños, ¿quieres verla? ✨",
          "Me encantaría seguir contándote sobre Guardianes, es una misión muy especial. ❤️"
        ];
        const randomNudge = nudges[Math.floor(Math.random() * nudges.length)];
        
        const nudgeMessage: Message = {
          id: `nudge-${Date.now()}`,
          text: randomNudge,
          sender: 'bot',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        
        setMessages(prev => [...prev, nudgeMessage]);
        lastActivityRef.current = Date.now();
      }
    };

    nudgeTimerRef.current = setInterval(checkNudge, 10000); // Check every 10s
    return () => {
      if (nudgeTimerRef.current) clearInterval(nudgeTimerRef.current);
    };
  }, [messages, isTyping]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (customInput?: string) => {
    const textToSend = customInput || input;
    if (!textToSend.trim()) return;

    lastActivityRef.current = Date.now();

    const userMessage: Message = {
      id: Date.now().toString(),
      text: textToSend,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    
    // STRICT RULE: 5 seconds delay for EVERY block
    setIsTyping(true);
    await new Promise(resolve => setTimeout(resolve, 5000));

    const history = messages.map(msg => ({
      role: msg.sender === 'user' ? 'user' as const : 'model' as const,
      parts: [{ text: msg.text }]
    }));
    history.push({ role: 'user', parts: [{ text: textToSend }] });

    const botReplyText = await getChatResponse(history);
    
    setIsTyping(false);

    if (!botReplyText) {
      const errorMsg: Message = {
        id: Date.now().toString(),
        text: 'Disculpa, ¿me repites eso? 🙏',
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errorMsg]);
      return;
    }

    // Split text into smaller bubbles if it contains multiple sentences or line breaks
    // This makes it feel much more human
    const chunks = botReplyText
      .split(/\n\n+|(?<=[.!?])\s+(?=[A-Z¡¿])/)
      .filter(chunk => chunk.trim().length > 0);

    for (let i = 0; i < chunks.length; i++) {
        // Subsequent blocks also wait 5 seconds
        if (i > 0) {
            setIsTyping(true);
            await new Promise(resolve => setTimeout(resolve, 5000));
            setIsTyping(false);
        }

        const botMessage: Message = {
          id: (Date.now() + i).toString(),
          text: chunks[i].trim(),
          sender: 'bot',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages(prev => [...prev, botMessage]);
        lastActivityRef.current = Date.now();
    }
  };

  const formatMessageText = (text: string) => {
    const targetUrl = "https://contribucinguardianesdelafe.netlify.app";
    if (text.includes(targetUrl)) {
      const parts = text.split(targetUrl);
      return (
        <div className="flex flex-col">
          {parts[0] && <p className="text-[14.5px] text-[#111b21] leading-[1.45] whitespace-pre-wrap">{parts[0]}</p>}
          <div className="my-3">
            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block w-full bg-[#e67e22] hover:bg-[#d35400] text-white font-black py-4 px-4 rounded-[12px] text-center transition-all shadow-md transform active:scale-[0.98] text-[16px] tracking-wide uppercase"
            >
              ¡DESCARGA AHORA!
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-[12px]" />
            </a>
          </div>
          {parts[1] && <p className="text-[14.5px] text-[#111b21] leading-[1.45] whitespace-pre-wrap">{parts[1]}</p>}
        </div>
      );
    }
    return <p className="text-[14.5px] text-[#111b21] leading-[1.45] whitespace-pre-wrap">{text}</p>;
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full max-w-2xl mx-auto bg-[#efe7de] relative overflow-hidden font-sans">
      {/* WhatsApp Doodle Background */}
      <div className="whatsapp-chat-bg" />

      {/* Header Match */}
      <header className="bg-white text-[#111b21] p-2 px-3 flex items-center justify-between z-20 border-b border-gray-200/50 shadow-sm shrink-0">
        <div className="flex items-center gap-1 flex-1 cursor-pointer">
          <ArrowLeft className="w-6 h-6 text-[#111b21] mr-0.5" />
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&auto=format&fit=crop" 
                alt="Profile" 
                className="w-10 h-10 rounded-full object-cover border border-gray-100"
              />
            </div>
            <div className="flex flex-col -gap-0.5">
              <h1 className="font-bold text-[16px] leading-[1.1] tracking-tight text-[#111b21]">+55 73 8820-2131</h1>
              <span className="text-[12px] text-[#667781] font-normal">Conta comercial</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <MoreVertical className="w-6 h-6 text-[#54656f] cursor-pointer" />
        </div>
      </header>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 pt-4 pb-2 flex flex-col gap-1 z-10 relative custom-scrollbar overflow-x-hidden"
      >
        <div className="flex justify-center mb-4 mt-1">
          <span className="bg-white text-[11.5px] text-[#54656f] px-4 py-1 rounded-lg shadow-[0_1px_1px_rgba(0,0,0,0.1)] font-medium uppercase tracking-[0.5px]">
            Hoje
          </span>
        </div>

        {/* Security Banner Match */}
        <div className="flex justify-center mb-4 px-1 w-full scale-[0.98]">
          <div className="bg-[#fcf5c3] py-2 px-3.5 rounded-xl text-[12.5px] text-center text-[#111b21] shadow-[0_1px_1px_rgba(0,0,0,0.08)] leading-[1.4] max-w-[400px] border border-[#f5efc3] text-balance">
            Esta empresa usa um serviço seguro da Meta para gerenciar esta conversa. Toque para saber más.
          </div>
        </div>

        {/* Instagram Ad Card */}
        <div className="flex justify-center mb-6 px-1 w-full">
          <div className="bg-white rounded-xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.08)] border border-gray-200/50 max-w-[400px] w-full">
            <div className="p-3.5 flex items-center gap-3 border-b border-gray-100">
              <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 shadow-inner">
                <img 
                  src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=200" 
                  alt="Pack Preview" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[15px] truncate text-[#111b21]">Anúncio do Instagram</span>
                  <span className="text-[#006aff] text-[13px] font-semibold shrink-0 cursor-pointer hover:underline">Mostrar detalhes</span>
                </div>
              </div>
            </div>
            <div className="p-4 pt-3.5 pb-2.5">
              <p className="text-[14.8px] text-[#111b21] leading-[1.45] mb-3 text-pretty">
                Hola! Soy María 😊 Aún tenemos copias digitales del pack bíblico disponibles. Son actividades hermosas y muy fáciles de imprimir. ¿Te gustaría que te las envíe ahora mismo para empezar?
              </p>
              <div className="flex justify-center items-center pt-3 border-t border-gray-100">
                <span className="text-[11px] text-[#8696a0] font-medium tracking-wide">Mensagem de saudação automática</span>
              </div>
            </div>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} mb-[2px]`}
            >
              <div 
                className={`max-w-[85%] p-2 px-3 rounded-xl shadow-[0_1px_1px_rgba(0,0,0,0.12)] relative ${
                  msg.sender === 'user' 
                    ? 'bg-[#e7ffdb] ml-10' 
                    : 'bg-white mr-10'
                }`}
              >
                <div className="pr-12 min-w-0 break-words overflow-hidden relative">
                  {formatMessageText(msg.text)}
                </div>
                
                <div className="absolute right-1.5 bottom-[5px] flex items-center gap-0.5">
                  <span className="text-[11px] text-[#667781] leading-none mb-[1px]">{msg.timestamp}</span>
                  {msg.sender === 'user' && <CheckCheck className="w-4 h-4 text-[#53bdeb] ml-0.5" />}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <div className="flex justify-start mb-2 relative ml-2">
            <div className="bg-white px-4 py-3 rounded-xl shadow-sm flex items-center gap-1.5 min-w-[65px] justify-center">
              <motion.div
                animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
                transition={{ duration: 0.8, repeat: Infinity, delay: 0 }}
                className="w-1.5 h-1.5 bg-[#54656f] rounded-full"
              />
              <motion.div
                animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
                transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }}
                className="w-1.5 h-1.5 bg-[#54656f] rounded-full"
              />
              <motion.div
                animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
                transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }}
                className="w-1.5 h-1.5 bg-[#54656f] rounded-full"
              />
            </div>
          </div>
        )}
      </div>

      {/* Input Area Optimized */}
      <div className="p-1 px-2 pb-2.5 flex items-end gap-2 z-20 bg-transparent shrink-0">
        <div className="flex-1 flex items-end bg-white rounded-[24px] px-3 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.1)] min-h-[48px]">
          <div className="h-10 flex items-center">
            <Smile className="w-6 h-6 text-[#8696a0] cursor-pointer" />
          </div>
          
          <div className="flex-1 px-2 mb-0.5">
             <textarea 
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Mensagem"
              rows={1}
              className="w-full bg-transparent text-[17px] py-[7px] border-none focus:outline-none placeholder-[#8696a0] resize-none overflow-hidden leading-[1.3] max-h-[150px]"
            />
          </div>

          <div className="h-10 flex items-center gap-3 text-[#8696a0]">
            <Paperclip className="w-[24px] h-[24px] cursor-pointer -rotate-45" />
            {!input.trim() && <Camera className="w-[24px] h-[24px] cursor-pointer" />}
          </div>
        </div>

        <button 
          onClick={() => handleSend()}
          className="bg-[#00a884] text-white p-3 rounded-full shadow-md flex items-center justify-center shrink-0 w-[48px] h-[48px] active:scale-95 transition-all"
        >
          {input.trim() ? <Send className="w-6 h-6 fill-current ml-0.5" /> : <Mic className="w-6 h-6" />}
        </button>
      </div>
    </div>
  );
}

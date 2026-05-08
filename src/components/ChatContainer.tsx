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
  const [input, setInput] = useState('Hola María. Vi el anuncio y quiero recibir el Pack de Inteligencia Emocional.');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (customInput?: string) => {
    const textToSend = customInput || input;
    if (!textToSend.trim()) return;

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
    <div className="flex flex-col h-screen max-w-2xl mx-auto bg-[#efe7de] relative overflow-hidden">
      {/* WhatsApp Doodle Background */}
      <div className="whatsapp-chat-bg" />

      {/* Header Match */}
      <header className="bg-white text-[#111b21] p-2 px-3 flex items-center justify-between z-20 border-b border-gray-200 shadow-sm">
        <div className="flex items-center gap-1.5 flex-1 cursor-pointer">
          <ArrowLeft className="w-6 h-6 text-[#111b21]" />
          <div className="flex items-center gap-2">
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=1000&auto=format&fit=crop" 
                alt="Profile" 
                className="w-10 h-10 rounded-full object-cover"
              />
            </div>
            <div className="flex flex-col">
              <h1 className="font-bold text-[16px] leading-[1.2] tracking-tight text-[#111b21]">+55 73 8820-2131</h1>
              <span className="text-[12px] text-[#667781] leading-none mt-0.5 font-normal">Conta comercial</span>
            </div>
          </div>
        </div>
        <div className="flex items-center">
          <MoreVertical className="w-6 h-6 text-[#54656f] cursor-pointer" />
        </div>
      </header>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 flex flex-col gap-1 z-10 relative custom-scrollbar pb-4"
      >
        <div className="flex justify-center mb-4 mt-1">
          <span className="bg-white text-[12px] text-[#54656f] px-3 py-1 rounded-lg shadow-sm font-medium">
            Hoje
          </span>
        </div>

        {/* Security Banner Match */}
        <div className="flex justify-center mb-4 px-2">
          <div className="bg-[#fcf5c3] py-2 px-4 rounded-xl text-[12.5px] text-center text-[#111b21] shadow-sm leading-[1.4] max-w-[95%] border border-transparent">
            Esta empresa usa um serviço seguro da Meta para gerenciar esta conversa. Toque para saber más.
          </div>
        </div>

        {/* Instagram Ad Card */}
        <div className="flex justify-center mb-6 px-2">
          <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 max-w-[95%]">
            <div className="p-3 flex items-center gap-3 border-b border-gray-100">
              <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0">
                <img 
                  src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=200" 
                  alt="Pack Preview" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[15px] truncate text-[#111b21]">Anúncio do Instagram</span>
                  <span className="text-[#006aff] text-[13px] font-medium shrink-0">Mostrar detalhes</span>
                </div>
              </div>
            </div>
            <div className="p-4 pt-3">
              <p className="text-[14.5px] text-[#111b21] leading-[1.4] mb-3">
                Hola! Soy María 😊 Aún tenemos copias digitales del pack bíblico disponibles. Son actividades hermosas y muy fáciles de imprimir. ¿Te gustaría que te las envíe ahora mismo para empezar?
              </p>
              <div className="flex justify-center items-center py-2 border-t border-gray-50">
                <span className="text-[11.5px] text-[#667781] italic">Mensagem de saudação automática</span>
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
                    ? 'bg-[#e7ffdb] rounded-tr-none ml-10' 
                    : 'bg-white rounded-tl-none mr-10'
                }`}
              >
                {/* Sharp Tail */}
                <div className={`absolute top-0 w-2 h-3.5 ${
                  msg.sender === 'user' 
                    ? '-right-[7.5px]' 
                    : '-left-[7.5px]'
                }`}>
                   <svg width="8" height="13" viewBox="0 0 8 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d={msg.sender === 'user'
                      ? "M0 0H8V13L0 0Z"
                      : "M8 0H0V13L8 0Z"} 
                      fill={msg.sender === 'user' ? "#e7ffdb" : "#ffffff"} 
                    />
                  </svg>
                </div>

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
            {/* Tail for Typing Bubble */}
            <div className="absolute top-0 -left-[7.5px] w-2 h-3.5">
              <svg width="8" height="13" viewBox="0 0 8 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M8 0H0V13L8 0Z" fill="#ffffff" />
              </svg>
            </div>
            <div className="bg-white px-4 py-3 rounded-xl rounded-tl-none shadow-sm flex items-center gap-1.5 min-w-[65px] justify-center">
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

      {/* Input Match Exactly */}
      <div className="p-1.5 px-2 pb-2.5 flex items-center gap-2 z-20 bg-transparent">
        <div className="flex-1 flex items-center bg-white rounded-[24px] px-3.5 py-2 shadow-sm">
          <Smile className="w-6 h-6 text-[#8696a0] cursor-pointer mr-2.5" />
          <div className="flex-1">
             <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Mensagem"
              className="w-full bg-transparent text-[17px] py-1 border-none focus:outline-none placeholder-[#8696a0]"
            />
          </div>
          <div className="flex items-center gap-4 text-[#8696a0] ml-2">
            <Paperclip className="w-6 h-6 cursor-pointer -rotate-45" />
            <Camera className="w-6 h-6 cursor-pointer" />
          </div>
        </div>

        <button 
          onClick={() => handleSend()}
          className="bg-[#00a884] text-white p-3.5 rounded-full shadow-md flex items-center justify-center shrink-0 w-[48px] h-[48px] active:scale-95 transition-transform"
        >
          {input.trim() ? <Send className="w-6 h-6 fill-current" /> : <Mic className="w-6 h-6" />}
        </button>
      </div>
    </div>
  );
}

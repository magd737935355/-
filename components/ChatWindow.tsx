import React, { useState, useRef, useEffect } from 'react';
import { Icons } from './Icon';
import { Message, ChatSession, AIPersona } from '../types';
import { sendMessageStream, initializeChat } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface ChatWindowProps {
  session: ChatSession;
  onBack: () => void;
  isMobile: boolean;
  onUpdateSession: (updatedSession: ChatSession) => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ session, onBack, isMobile, onUpdateSession }) => {
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<Message[]>(session.messages);
  const [isTyping, setIsTyping] = useState(false);
  const [persona, setPersona] = useState<AIPersona>('friendly');
  const [showPersonaMenu, setShowPersonaMenu] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isAIContact = session.contact.id === 'ai';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handlePersonaChange = (newPersona: AIPersona) => {
    setPersona(newPersona);
    setShowPersonaMenu(false);
    if (isAIContact) {
      initializeChat(newPersona);
      
      const systemNote: Message = {
        id: `sys-${Date.now()}`,
        text: `_AI tone switched to **${newPersona}**_`,
        sender: 'ai',
        timestamp: new Date(),
        status: 'read'
      };
      
      const updatedMessages = [...messages, systemNote];
      setMessages(updatedMessages);
      onUpdateSession({
        ...session,
        messages: updatedMessages
      });
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMsgText = inputValue;
    setInputValue('');

    const newUserMsg: Message = {
      id: Date.now().toString(),
      text: userMsgText,
      sender: 'user',
      timestamp: new Date(),
      status: 'sent',
    };

    const updatedMessages = [...messages, newUserMsg];
    setMessages(updatedMessages);
    
    onUpdateSession({
        ...session,
        messages: updatedMessages,
        lastMessage: userMsgText,
        lastMessageTime: new Date()
    });

    setIsTyping(true);

    try {
        let aiResponseText = "";
        const aiMsgId = (Date.now() + 1).toString();
        
        const placeholderAiMsg: Message = {
            id: aiMsgId,
            text: "",
            sender: 'ai',
            timestamp: new Date(),
            status: 'read'
        };
        
        setMessages(prev => [...prev, placeholderAiMsg]);

        const stream = sendMessageStream(userMsgText);

        for await (const chunk of stream) {
            aiResponseText += chunk;
            setMessages(prev => prev.map(m => m.id === aiMsgId ? { ...m, text: aiResponseText } : m));
        }

        onUpdateSession({
            ...session,
            messages: [...updatedMessages, { ...placeholderAiMsg, text: aiResponseText }],
            lastMessage: aiResponseText,
            lastMessageTime: new Date()
        });

    } catch (e) {
        console.error("Error getting AI response", e);
    } finally {
        setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#efeae2] relative">
      {/* Header */}
      <div className="h-16 bg-[#f0f2f5] flex items-center justify-between px-4 py-2 border-b border-gray-200 z-10 flex-shrink-0">
        <div className="flex items-center gap-3">
          {isMobile && (
            <button onClick={onBack} className="mr-1 text-[#54656f]">
              <Icons.ArrowLeft className="w-6 h-6" />
            </button>
          )}
          <div className="w-10 h-10 rounded-full overflow-hidden cursor-pointer">
            <img src={session.contact.avatar} alt={session.contact.name} className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col cursor-pointer">
            <h3 className="text-[#111b21] font-medium text-base leading-tight">{session.contact.name}</h3>
            <span className="text-xs text-[#667781]">{isTyping ? 'typing...' : 'online'}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4 text-[#54656f]">
          {isAIContact && (
            <div className="relative">
              <button 
                onClick={() => setShowPersonaMenu(!showPersonaMenu)}
                className="flex items-center gap-1 text-xs font-medium bg-white/50 hover:bg-white px-2 py-1 rounded-full border border-gray-200 transition-colors"
              >
                Tone: <span className="capitalize text-[#00a884]">{persona}</span>
              </button>
              
              {showPersonaMenu && (
                <div className="absolute top-full right-0 mt-1 w-32 bg-white shadow-lg rounded-md overflow-hidden z-20 border border-gray-200">
                  {(['friendly', 'professional', 'witty'] as AIPersona[]).map((p) => (
                    <button
                      key={p}
                      onClick={() => handlePersonaChange(p)}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 capitalize ${persona === p ? 'text-[#00a884] font-bold' : 'text-gray-700'}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          <Icons.Video className="w-6 h-6 cursor-pointer" />
          <Icons.Phone className="w-5 h-5 cursor-pointer" />
          <div className="w-[1px] h-6 bg-gray-300 mx-1"></div>
          <Icons.Search className="w-5 h-5 cursor-pointer" />
          <Icons.MoreVertical className="w-5 h-5 cursor-pointer" />
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 whatsapp-bg relative z-0">
        <div className="flex flex-col justify-end min-h-full pb-2">
            <div className="flex justify-center mb-6">
                <div className="bg-[#ffeecd] text-[#54656f] text-xs px-3 py-1.5 rounded-lg shadow-sm text-center max-w-[90%]">
                    <span className="flex items-center justify-center gap-1">
                         Messages are end-to-end encrypted. No one outside of this chat, not even WhatsApp, can read or listen to them.
                    </span>
                </div>
            </div>

            {messages.map((msg, index) => {
                const isAi = msg.sender === 'ai';
                return (
                    <div 
                        key={msg.id || index} 
                        className={`flex mb-2 ${isAi ? 'justify-start' : 'justify-end'}`}
                    >
                        <div 
                            className={`relative max-w-[85%] sm:max-w-[65%] px-3 py-1.5 rounded-lg shadow-sm text-sm 
                                ${isAi ? 'bg-white rounded-tl-none' : 'bg-[#d9fdd3] rounded-tr-none'}`}
                        >
                            <div className={`text-[#111b21] pb-4 markdown-content ${isAi ? 'pt-1' : ''}`} dir="auto">
                                {isAi ? (
                                     <ReactMarkdown 
                                        components={{
                                            code: ({node, className, children, ...props}) => {
                                                return <code className={`${className} bg-gray-100 rounded px-1 text-red-500`} {...props}>{children}</code>
                                            },
                                            pre: ({node, children, ...props}) => {
                                                return <pre className="bg-gray-100 p-2 rounded overflow-x-auto my-2 text-xs" {...props}>{children}</pre>
                                            },
                                            p: ({children}) => <p className="mb-0">{children}</p>
                                        }}
                                     >
                                        {msg.text}
                                     </ReactMarkdown>
                                ) : (
                                    msg.text
                                )}
                            </div>
                            <div className="absolute bottom-1 right-2 flex items-center gap-1">
                                <span className="text-[11px] text-[#667781] min-w-fit">
                                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                {!isAi && (
                                    <Icons.CheckCheck className={`w-3.5 h-3.5 ${msg.status === 'read' ? 'text-[#53bdeb]' : 'text-[#667781]'}`} />
                                )}
                            </div>
                        </div>
                    </div>
                );
            })}
            <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="min-h-[60px] bg-[#f0f2f5] px-4 py-2 flex items-end gap-3 border-t border-gray-200 z-10">
        <div className="mb-2.5">
            <Icons.Smile className="w-6 h-6 text-[#54656f] cursor-pointer hover:text-[#41525d]" />
        </div>
        <div className="mb-2.5 relative group">
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={() => alert("File upload mock")} 
            />
            <Icons.Paperclip 
                className="w-6 h-6 text-[#54656f] cursor-pointer hover:text-[#41525d]" 
                onClick={() => fileInputRef.current?.click()}
            />
        </div>
        <div className="flex-1 bg-white rounded-lg min-h-[40px] flex items-center my-1 px-3 shadow-sm">
            <input 
                type="text" 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Type a message" 
                className="w-full bg-transparent border-none outline-none text-[#111b21] text-[15px] placeholder-[#54656f] py-2"
                dir="auto"
            />
        </div>
        <div className="mb-2.5">
            {inputValue.trim() ? (
                <button onClick={handleSendMessage} className="text-[#54656f] hover:text-[#41525d]">
                    <Icons.Send className="w-6 h-6" />
                </button>
            ) : (
                <button className="text-[#54656f] hover:text-[#41525d]">
                    <Icons.Mic className="w-6 h-6" />
                </button>
            )}
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
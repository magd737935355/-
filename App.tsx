import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import { ChatSession } from './types';
import { initializeChat } from './services/geminiService';

// Mock initial data
const INITIAL_SESSIONS: ChatSession[] = [
  {
    id: '1',
    contact: {
      id: 'ai',
      name: 'WhatsApp AI',
      avatar: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/WhatsApp.svg/1200px-WhatsApp.svg.png',
      status: 'online'
    },
    messages: [
      {
        id: 'welcome-msg',
        text: '👋 Hello! I am your AI assistant on WhatsApp. I am powered by Gemini Flash Lite for ultra-fast responses! How can I help you today?',
        sender: 'ai',
        timestamp: new Date(),
        status: 'read'
      }
    ],
    lastMessage: '👋 Hello! I am your AI assistant...',
    lastMessageTime: new Date(),
    unreadCount: 1
  },
  {
    id: '2',
    contact: {
      id: 'mom',
      name: 'Mom',
      avatar: 'https://picsum.photos/seed/mom/200',
      status: 'offline'
    },
    messages: [],
    lastMessage: 'Call me later',
    lastMessageTime: new Date(Date.now() - 3600000),
    unreadCount: 0
  },
  {
    id: '3',
    contact: {
      id: 'work',
      name: 'Work Group',
      avatar: 'https://picsum.photos/seed/work/200',
      status: 'online'
    },
    messages: [],
    lastMessage: 'Meeting at 3PM',
    lastMessageTime: new Date(Date.now() - 86400000),
    unreadCount: 3
  }
];

const App: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>(INITIAL_SESSIONS);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Initialize AI on load
  useEffect(() => {
    initializeChat();
  }, []);

  const handleSelectSession = (id: string) => {
    setActiveSessionId(id);
    
    // Mark as read
    setSessions(prev => prev.map(s => 
        s.id === id ? { ...s, unreadCount: 0 } : s
    ));
  };

  const handleUpdateSession = (updatedSession: ChatSession) => {
    setSessions(prev => prev.map(s => 
        s.id === updatedSession.id ? updatedSession : s
    ));
  };

  const activeSession = sessions.find(s => s.id === activeSessionId);

  // Background for desktop empty state
  const EmptyState = () => (
    <div className="flex-1 bg-[#f0f2f5] border-b-[6px] border-[#25d366] h-full flex flex-col items-center justify-center text-center px-10">
        <img 
            src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/WhatsApp.svg/1200px-WhatsApp.svg.png" 
            alt="WhatsApp" 
            className="w-24 h-24 mb-10 opacity-40 grayscale"
        />
        <h2 className="text-[#41525d] text-3xl font-light mb-4">WhatsApp Web</h2>
        <p className="text-[#667781] text-sm leading-6">
            Send and receive messages without keeping your phone online.<br/>
            Use WhatsApp on up to 4 linked devices and 1 phone.
        </p>
        <div className="mt-10 flex items-center gap-2 text-[#8696a0] text-xs">
            <span className="text-[10px]">🔒</span> End-to-end encrypted
        </div>
    </div>
  );

  return (
    <div className="h-full w-full flex overflow-hidden relative shadow-lg xl:my-0 xl:mx-auto">
      {/* Sidebar - Always visible on desktop, visible on mobile if no chat active */}
      <Sidebar 
        sessions={sessions} 
        activeSessionId={activeSessionId || ''} 
        onSelectSession={handleSelectSession}
        isMobile={isMobile}
        isOpen={!activeSessionId}
      />

      {/* Chat Window or Empty State */}
      {activeSession ? (
        <div className={`${isMobile ? 'fixed inset-0 z-50' : 'flex-1'} h-full`}>
            <ChatWindow 
                session={activeSession} 
                onBack={() => setActiveSessionId(null)}
                isMobile={isMobile}
                onUpdateSession={handleUpdateSession}
            />
        </div>
      ) : (
        !isMobile && <EmptyState />
      )}
    </div>
  );
};

export default App;
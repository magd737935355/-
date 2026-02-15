import React from 'react';
import { Icons } from './Icon';
import { ChatSession } from '../types';

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  isMobile: boolean;
  isOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ sessions, activeSessionId, onSelectSession, isMobile, isOpen }) => {
  if (isMobile && !isOpen) return null;

  return (
    <div className={`${isMobile ? 'w-full' : 'w-[400px]'} h-full bg-white border-r border-gray-200 flex flex-col flex-shrink-0 transition-all`}>
      {/* Header */}
      <div className="h-16 bg-[#f0f2f5] flex items-center justify-between px-4 py-2 border-b border-gray-200 flex-shrink-0">
        <div className="w-10 h-10 rounded-full bg-gray-300 overflow-hidden cursor-pointer">
          <img src="https://picsum.photos/200/200?random=user" alt="My Avatar" className="w-full h-full object-cover" />
        </div>
        <div className="flex items-center gap-5 text-[#54656f]">
          <Icons.Community className="w-6 h-6 cursor-pointer" />
          <Icons.Status className="w-6 h-6 cursor-pointer" />
          <Icons.MessageSquarePlus className="w-6 h-6 cursor-pointer" />
          <Icons.MoreVertical className="w-6 h-6 cursor-pointer" />
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-3 py-2 bg-white border-b border-gray-100 flex-shrink-0">
        <div className="bg-[#f0f2f5] rounded-lg px-4 py-2 flex items-center gap-3">
          <Icons.Search className="w-5 h-5 text-[#54656f]" />
          <input 
            type="text" 
            placeholder="Search or start new chat" 
            className="bg-transparent border-none outline-none text-sm w-full placeholder-[#54656f]"
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto bg-white">
        {sessions.map((session) => (
          <div 
            key={session.id}
            onClick={() => onSelectSession(session.id)}
            className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-[#f5f6f6] transition-colors ${activeSessionId === session.id ? 'bg-[#f0f2f5]' : ''}`}
          >
            <div className="relative">
              <img src={session.contact.avatar} alt={session.contact.name} className="w-12 h-12 rounded-full object-cover" />
            </div>
            <div className="flex-1 border-b border-gray-100 pb-3 h-full flex flex-col justify-center">
              <div className="flex justify-between items-center mb-1">
                <h3 className="text-[#111b21] font-medium text-[17px]">{session.contact.name}</h3>
                <span className={`text-xs ${session.unreadCount > 0 ? 'text-[#00a884] font-medium' : 'text-[#667781]'}`}>
                  {new Date(session.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-[#667781] text-sm truncate max-w-[200px]">{session.lastMessage}</p>
                {session.unreadCount > 0 && (
                  <span className="bg-[#00a884] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[1.2rem] text-center">
                    {session.unreadCount}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
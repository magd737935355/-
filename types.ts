export type AIPersona = 'friendly' | 'professional' | 'witty';

export interface User {
  id: string;
  name: string;
  avatar: string;
  status?: string;
}

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  status: 'sent' | 'delivered' | 'read';
  isTyping?: boolean; // For temporary typing indicator
}

export interface ChatSession {
  id: string;
  contact: User;
  messages: Message[];
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
}
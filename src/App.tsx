/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Trash2, Plus, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { sendMessageStream } from './services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const modelMessageId = (Date.now() + 1).toString();
    const modelMessage: Message = {
      id: modelMessageId,
      role: 'model',
      content: '',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, modelMessage]);

    try {
      const history = messages.map((m) => ({
        role: m.role,
        parts: [{ text: m.content }],
      }));

      let fullResponse = '';
      const stream = sendMessageStream(userMessage.content, history);

      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === modelMessageId ? { ...msg, content: fullResponse } : msg
          )
        );
      }
    } catch (error) {
      console.error('Error calling Gemini:', error);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === modelMessageId
            ? { ...msg, content: 'Sorry, I encountered an error. Please try again.' }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  const startNewChat = () => {
    setMessages([]);
    setIsSidebarOpen(false);
  };

  return (
    <div className="flex h-screen bg-[#131314] text-[#e3e3e3] font-sans selection:bg-blue-500/30">
      {/* Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              className="fixed lg:static inset-y-0 left-0 w-72 bg-[#1e1f20] z-50 flex flex-col border-r border-white/5"
            >
              <div className="p-4 flex flex-col h-full">
                <button
                  onClick={startNewChat}
                  className="flex items-center gap-3 px-4 py-3 bg-[#2b2c2d] hover:bg-[#333537] rounded-full transition-colors mb-6 text-sm font-medium"
                >
                  <Plus size={20} />
                  New chat
                </button>

                <div className="flex-1 overflow-y-auto">
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4 px-4">
                    Recent
                  </div>
                  {/* Recent chats placeholder */}
                  <div className="space-y-1">
                    <div className="px-4 py-2 text-sm text-gray-400 italic">
                      No recent chats
                    </div>
                  </div>
                </div>

                <div className="mt-auto pt-4 border-t border-white/5">
                  <button
                    onClick={clearChat}
                    className="flex items-center gap-3 w-full px-4 py-3 hover:bg-[#333537] rounded-lg transition-colors text-sm text-gray-400"
                  >
                    <Trash2 size={18} />
                    Clear conversations
                  </button>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-4 lg:px-6 border-b border-white/5 bg-[#131314]/80 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-white/5 rounded-full transition-colors lg:hidden"
            >
              <Menu size={24} />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Sparkles size={18} className="text-white" />
              </div>
              <h1 className="text-xl font-semibold tracking-tight">Nisar AI</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10 text-xs font-medium text-gray-400">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              Gemini 3 Flash
            </div>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar scroll-smooth">
          <div className="max-w-3xl mx-auto px-4 py-8 lg:py-12">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-6 mt-20">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/20 mb-4"
                >
                  <Sparkles size={40} className="text-white" />
                </motion.div>
                <motion.h2
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent"
                >
                  Hello, I'm Nisar AI
                </motion.h2>
                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-gray-400 text-lg max-w-md"
                >
                  How can I help you today? I can help you write, learn, or just chat.
                </motion.p>
                
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl mt-8"
                >
                  {[
                    "Write a poem about space",
                    "Explain quantum computing",
                    "Help me plan a trip to Japan",
                    "Give me a healthy dinner recipe"
                  ].map((suggestion, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setInput(suggestion);
                        // Use a timeout to ensure state is updated before submit
                        setTimeout(() => {
                          const form = document.querySelector('form');
                          form?.requestSubmit();
                        }, 0);
                      }}
                      className="p-4 bg-[#1e1f20] hover:bg-[#2b2c2d] border border-white/5 rounded-xl text-left text-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                      {suggestion}
                    </button>
                  ))}
                </motion.div>
              </div>
            ) : (
              <div className="space-y-8">
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "flex gap-4 lg:gap-6",
                      message.role === 'user' ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                      message.role === 'user' 
                        ? "bg-purple-600 text-white" 
                        : "bg-blue-600 text-white"
                    )}>
                      {message.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                    </div>
                    <div className={cn(
                      "flex-1 max-w-[85%] space-y-2",
                      message.role === 'user' ? "text-right" : "text-left"
                    )}>
                      <div className={cn(
                        "inline-block px-4 py-3 rounded-2xl text-[15px] leading-relaxed",
                        message.role === 'user' 
                          ? "bg-[#2b2c2d] text-white rounded-tr-none" 
                          : "text-gray-200"
                      )}>
                        {message.role === 'model' ? (
                          <div className="prose prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-[#1e1f20] prose-pre:border prose-pre:border-white/10">
                            <Markdown>{message.content}</Markdown>
                            {isLoading && message.content === '' && (
                              <div className="flex gap-1 mt-2">
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" />
                              </div>
                            )}
                          </div>
                        ) : (
                          message.content
                        )}
                      </div>
                      <div className="text-[10px] text-gray-500 uppercase tracking-widest px-1">
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </motion.div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 lg:p-6 bg-gradient-to-t from-[#131314] via-[#131314] to-transparent">
          <div className="max-w-3xl mx-auto relative">
            <form
              onSubmit={handleSubmit}
              className="relative flex items-end gap-2 bg-[#1e1f20] border border-white/10 rounded-3xl p-2 pl-4 focus-within:border-blue-500/50 transition-all shadow-2xl"
            >
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
                placeholder="Enter a prompt here"
                rows={1}
                className="flex-1 bg-transparent border-none focus:ring-0 text-white py-3 resize-none max-h-60 custom-scrollbar"
                style={{ height: 'auto' }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = 'auto';
                  target.style.height = `${target.scrollHeight}px`;
                }}
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className={cn(
                  "p-3 rounded-full transition-all shrink-0",
                  input.trim() && !isLoading
                    ? "bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-600/20"
                    : "text-gray-600 cursor-not-allowed"
                )}
              >
                <Send size={20} />
              </button>
            </form>
            <p className="text-[10px] text-center text-gray-500 mt-3 px-4">
              Nisar AI may display inaccurate info, including about people, so double-check its responses.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

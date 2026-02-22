"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Menu, Moon, Sun } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { ScrollArea } from '../components/ui/scroll-area';
import { Separator } from '../components/ui/separator';
import { 
  EmpathyCard, 
  BibleVerseCard, 
  SermonSourceCard, 
  TypingIndicator 
} from '../components/chat/MessageComponents';
import { cn } from '../utils/cn';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: {
    text?: string;
    verse?: { text: string; reference: string };
    sermon?: { title: string; preacher: string; church: string; avatarUrl: string; link: string };
  };
}

export function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: { text: inputValue }
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    // Simulate AI delay
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: {
          text: "I hear the weight in your words, and I want you to know that your feelings are valid. In seasons of doubt or weariness, it's natural to question, yet you are never walking this path alone.",
          verse: {
            text: "Come to me, all you who are weary and burdened, and I will give you rest. Take my yoke upon you and learn from me, for I am gentle and humble in heart, and you will find rest for your souls.",
            reference: "Matthew 11:28-29"
          },
          sermon: {
            title: "Finding Rest in a Restless World",
            preacher: "Tim Keller",
            church: "Redeemer Presbyterian Church",
            avatarUrl: "https://images.unsplash.com/photo-1642034596031-da17276d2136?w=150&h=150&fit=crop",
            link: "https://www.youtube.com/results?search_query=tim+keller+finding+rest"
          }
        }
      };
      
      setMessages(prev => [...prev, aiResponse]);
      setIsLoading(false);
    }, 2500);
  };

  return (
    <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden selection:bg-primary/20">
      {/* Header */}
      <header className="flex-none px-6 py-4 border-b border-border/40 backdrop-blur-md bg-background/80 sticky top-0 z-50">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-full">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-serif font-semibold tracking-tight">Sanctuary AI</h1>
              <p className="text-xs text-muted-foreground">A quiet space for your soul</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <Button variant="ghost" size="icon" className="rounded-full hover:bg-secondary/50">
               <Menu className="w-5 h-5 text-muted-foreground" />
             </Button>
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <ScrollArea className="flex-1 w-full relative">
        <div className="max-w-3xl mx-auto px-4 py-8 min-h-full flex flex-col justify-end">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-6 animate-in fade-in duration-700">
              <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center mb-4 ring-1 ring-primary/20 shadow-[0_0_30px_-5px_rgba(212,175,55,0.15)]">
                <Sparkles className="w-8 h-8 text-primary/60" />
              </div>
              <h2 className="text-2xl md:text-3xl font-serif text-foreground/90">
                Share your heart's burden
              </h2>
              <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
                Whether you're seeking comfort, wisdom, or just a listening ear, 
                this space is sacred and safe for you.
              </p>
            </div>
          ) : (
            <div className="space-y-8 pb-4">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className={cn(
                    "flex w-full",
                    msg.role === 'user' ? "justify-end" : "justify-start"
                  )}
                >
                  <div className={cn(
                    "max-w-[85%] md:max-w-[75%]",
                    msg.role === 'user' ? "ml-auto" : "mr-auto"
                  )}>
                    {msg.role === 'user' ? (
                      <div className="bg-primary/10 text-foreground px-6 py-4 rounded-2xl rounded-tr-none shadow-sm backdrop-blur-sm border border-primary/10">
                        <p className="text-base leading-relaxed">{msg.content.text}</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* 1. Empathy Message */}
                        {msg.content.text && <EmpathyCard text={msg.content.text} />}
                        
                        {/* 2. Bible Verse */}
                        {msg.content.verse && (
                          <BibleVerseCard 
                            verse={msg.content.verse.text} 
                            reference={msg.content.verse.reference} 
                          />
                        )}
                        
                        {/* 3. Sermon Source */}
                        {msg.content.sermon && (
                          <SermonSourceCard 
                            title={msg.content.sermon.title} 
                            preacher={msg.content.sermon.preacher} 
                            church={msg.content.sermon.church} 
                            avatarUrl={msg.content.sermon.avatarUrl} 
                            link={msg.content.sermon.link} 
                          />
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              {isLoading && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="flex-none p-4 md:p-6 bg-background/80 backdrop-blur-lg border-t border-border/40 sticky bottom-0 z-50">
        <div className="max-w-3xl mx-auto relative group">
          <div className="absolute -inset-1 rounded-full opacity-0" />
          <form 
            onSubmit={handleSendMessage}
            className="relative flex items-center bg-card/80 backdrop-blur-xl rounded-full border border-border/60 shadow-lg focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary/40 transition-all duration-300"
          >
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Share what's on your mind..."
              className="flex-1 bg-transparent border-none focus-visible:ring-0 focus-visible:ring-offset-0 px-6 py-4 h-14 text-base placeholder:text-muted-foreground/60 rounded-full"
              disabled={isLoading}
            />
            <Button 
              type="submit" 
              size="icon" 
              disabled={!inputValue.trim() || isLoading}
              className={cn(
                "absolute right-2 h-10 w-10 rounded-full transition-all duration-300",
                inputValue.trim() ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-muted text-muted-foreground"
              )}
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
          <p className="text-center text-[10px] text-muted-foreground mt-3 font-medium tracking-wide opacity-60">
            Sanctuary AI provides spiritual support but is not a replacement for professional counseling.
          </p>
        </div>
      </div>
    </div>
  );
}

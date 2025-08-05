import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Message } from '../types';
import { Send, Sparkles, Crown, ThumbsUp, ThumbsDown, Copy, Share2, MoreVertical } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AdvancedChatInterfaceProps {
  messages: Message[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  userSubscription: string;
  onStreamMessage?: (chunk: string) => void;
}

const AdvancedChatInterface: React.FC<AdvancedChatInterfaceProps> = ({
  messages,
  onSendMessage,
  isLoading,
  userSubscription,
  onStreamMessage
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState('');
  const [selectedMessage, setSelectedMessage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingMessage, scrollToBottom]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSendMessage(inputValue.trim());
      setInputValue('');
      setIsTyping(true);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const copyMessage = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      // Show success toast
    } catch (error) {
      console.error('Failed to copy message:', error);
    }
  };

  const handleMessageReaction = (messageId: string, reaction: 'like' | 'dislike') => {
    // Track reaction analytics
    console.log(`Message ${messageId} ${reaction}d`);
  };

  const MessageBubble: React.FC<{ message: Message }> = ({ message }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div className={`relative group max-w-3xl ${message.sender === 'user' ? 'order-2' : 'order-1'}`}>
        <div className={`message-bubble ${message.sender === 'user' ? 'user-message' : 'bot-message'}`}>
          <div className="prose prose-sm max-w-none">
            {message.content}
          </div>
          
          {/* Message Actions */}
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="flex space-x-1">
              <button
                onClick={() => copyMessage(message.content)}
                className="p-1 rounded hover:bg-gray-100 transition-colors"
                title="Copy message"
              >
                <Copy className="w-4 h-4" />
              </button>
              <button
                onClick={() => setSelectedMessage(selectedMessage === message.id ? null : message.id)}
                className="p-1 rounded hover:bg-gray-100 transition-colors"
                title="More options"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Message Reactions */}
        {message.sender === 'bot' && (
          <div className="flex space-x-2 mt-2 ml-2">
            <button
              onClick={() => handleMessageReaction(message.id, 'like')}
              className="p-1 rounded-full hover:bg-green-100 transition-colors"
              title="Like"
            >
              <ThumbsUp className="w-4 h-4 text-green-600" />
            </button>
            <button
              onClick={() => handleMessageReaction(message.id, 'dislike')}
              className="p-1 rounded-full hover:bg-red-100 transition-colors"
              title="Dislike"
            >
              <ThumbsDown className="w-4 h-4 text-red-600" />
            </button>
          </div>
        )}

        {/* Premium Suggestion */}
        {message.metadata?.isPremium && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg"
          >
            <div className="flex items-center space-x-2">
              <Crown className="w-5 h-5 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-800">
                Premium Feature Available
              </span>
            </div>
            <p className="text-sm text-yellow-700 mt-1">
              Upgrade to access advanced features and unlimited conversations.
            </p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Enhanced Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">AI Business Partner</h1>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <p className="text-sm text-gray-500">Online • Intelligent Assistant</p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {userSubscription === 'free' && (
              <button className="btn-premium text-sm px-4 py-2">
                <Crown className="w-4 h-4 mr-2" />
                Try Premium
              </button>
            )}
            {userSubscription === 'premium' && (
              <span className="premium-badge">
                <Crown className="w-3 h-3 mr-1" />
                Premium
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        <AnimatePresence>
          {messages.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12"
            >
              <div className="w-16 h-16 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">Welcome! 👋</h2>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                I'm your AI business partner. I can help you with marketing, content creation, 
                brand development, and much more. Let's get started!
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
                <div className="p-4 bg-white rounded-lg border border-gray-200">
                  <h3 className="font-medium text-gray-900 mb-2">Marketing Strategy</h3>
                  <p className="text-sm text-gray-600">Get expert advice on your marketing campaigns</p>
                </div>
                <div className="p-4 bg-white rounded-lg border border-gray-200">
                  <h3 className="font-medium text-gray-900 mb-2">Content Creation</h3>
                  <p className="text-sm text-gray-600">Generate social media posts and blog articles</p>
                </div>
                <div className="p-4 bg-white rounded-lg border border-gray-200">
                  <h3 className="font-medium text-gray-900 mb-2">Brand Development</h3>
                  <p className="text-sm text-gray-600">Define your brand voice and positioning</p>
                </div>
              </div>
            </motion.div>
          ) : (
            messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))
          )}
        </AnimatePresence>
        
        {/* Streaming Message */}
        {streamingMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start mb-4"
          >
            <div className="message-bubble bot-message">
              <div className="prose prose-sm max-w-none">
                {streamingMessage}
                <span className="inline-block w-2 h-4 bg-primary-500 animate-pulse ml-1"></span>
              </div>
            </div>
          </motion.div>
        )}
        
        {/* Typing Indicator */}
        {isTyping && !streamingMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start mb-4"
          >
            <div className="bg-gray-100 rounded-2xl px-4 py-3">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </motion.div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Enhanced Input Area */}
      <div className="bg-white border-t border-gray-200 px-6 py-4">
        <form onSubmit={handleSubmit} className="flex space-x-3">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything about business, marketing, content creation..."
              className="input-field pr-12 resize-none"
              rows={1}
              disabled={isLoading}
              style={{ minHeight: '44px', maxHeight: '120px' }}
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-primary-500 hover:text-primary-600 disabled:text-gray-400 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </form>
        
        {/* Quick Actions */}
        <div className="flex space-x-2 mt-3">
          <button
            onClick={() => setInputValue('Help me create a marketing strategy')}
            className="text-xs px-3 py-1 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
          >
            Marketing Strategy
          </button>
          <button
            onClick={() => setInputValue('Create social media content for my business')}
            className="text-xs px-3 py-1 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
          >
            Content Creation
          </button>
          <button
            onClick={() => setInputValue('Help me develop my brand')}
            className="text-xs px-3 py-1 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
          >
            Brand Development
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdvancedChatInterface; 
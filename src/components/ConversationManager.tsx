import React, { useState, useEffect, useCallback } from 'react';
import { Conversation, Message, User } from '../types';
import { DatabaseService } from '../services/databaseService';
import { 
  Search, 
  Plus, 
  Trash2, 
  Download, 
  Share2, 
  Edit3, 
  Star, 
  StarOff,
  Filter,
  SortAsc,
  SortDesc,
  MoreVertical,
  MessageSquare,
  Calendar,
  Tag
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ConversationManagerProps {
  user: User;
  onSelectConversation: (conversation: Conversation) => void;
  onNewConversation: () => void;
  currentConversationId?: string;
}

interface ConversationWithStats extends Conversation {
  messageCount: number;
  lastMessageTime: Date;
  averageResponseTime: number;
  premiumFeaturesUsed: number;
}

const ConversationManager: React.FC<ConversationManagerProps> = ({
  user,
  onSelectConversation,
  onNewConversation,
  currentConversationId
}) => {
  const [conversations, setConversations] = useState<ConversationWithStats[]>([]);
  const [filteredConversations, setFilteredConversations] = useState<ConversationWithStats[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'title' | 'messages' | 'premium'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filterType, setFilterType] = useState<'all' | 'premium' | 'free'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedConversations, setSelectedConversations] = useState<string[]>([]);
  const [showBulkActions, setShowBulkActions] = useState(false);

  const databaseService = new DatabaseService();

  useEffect(() => {
    loadConversations();
  }, [user.id]);

  useEffect(() => {
    filterAndSortConversations();
  }, [conversations, searchTerm, sortBy, sortOrder, filterType]);

  const loadConversations = async () => {
    try {
      setIsLoading(true);
      const userConversations = await databaseService.getConversations(user.id);
      
      // Enhance conversations with stats
      const conversationsWithStats = await Promise.all(
        userConversations.map(async (conversation) => {
          const messages = await databaseService.getMessages(conversation.id);
          const premiumFeaturesUsed = messages.filter(msg => 
            msg.metadata?.isPremium || msg.metadata?.premiumFeaturesUsed
          ).length;
          
          return {
            ...conversation,
            messageCount: messages.length,
            lastMessageTime: messages.length > 0 ? messages[messages.length - 1].timestamp : conversation.createdAt,
            averageResponseTime: calculateAverageResponseTime(messages),
            premiumFeaturesUsed
          };
        })
      );
      
      setConversations(conversationsWithStats);
    } catch (error) {
      console.error('Error loading conversations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateAverageResponseTime = (messages: Message[]): number => {
    if (messages.length < 2) return 0;
    
    let totalTime = 0;
    let count = 0;
    
    for (let i = 1; i < messages.length; i++) {
      if (messages[i].sender === 'bot' && messages[i-1].sender === 'user') {
        const timeDiff = messages[i].timestamp.getTime() - messages[i-1].timestamp.getTime();
        totalTime += timeDiff;
        count++;
      }
    }
    
    return count > 0 ? totalTime / count : 0;
  };

  const filterAndSortConversations = () => {
    let filtered = conversations;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(conversation =>
        conversation.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        conversation.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(conversation =>
        filterType === 'premium' ? conversation.premiumFeaturesUsed > 0 : conversation.premiumFeaturesUsed === 0
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'date':
          comparison = b.lastMessageTime.getTime() - a.lastMessageTime.getTime();
          break;
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'messages':
          comparison = b.messageCount - a.messageCount;
          break;
        case 'premium':
          comparison = b.premiumFeaturesUsed - a.premiumFeaturesUsed;
          break;
      }
      
      return sortOrder === 'asc' ? -comparison : comparison;
    });

    setFilteredConversations(filtered);
  };

  const handleConversationClick = (conversation: Conversation) => {
    onSelectConversation(conversation);
  };

  const handleNewConversation = () => {
    onNewConversation();
  };

  const handleDeleteConversation = async (conversationId: string) => {
    if (window.confirm('Are you sure you want to delete this conversation? This action cannot be undone.')) {
      try {
        await databaseService.deleteConversation(conversationId);
        setConversations(prev => prev.filter(c => c.id !== conversationId));
      } catch (error) {
        console.error('Error deleting conversation:', error);
      }
    }
  };

  const handleBulkDelete = async () => {
    if (window.confirm(`Are you sure you want to delete ${selectedConversations.length} conversations?`)) {
      try {
        await Promise.all(selectedConversations.map(id => databaseService.deleteConversation(id)));
        setConversations(prev => prev.filter(c => !selectedConversations.includes(c.id)));
        setSelectedConversations([]);
        setShowBulkActions(false);
      } catch (error) {
        console.error('Error bulk deleting conversations:', error);
      }
    }
  };

  const handleExportConversation = async (conversation: Conversation) => {
    try {
      const messages = await databaseService.getMessages(conversation.id);
      const exportData = {
        conversation,
        messages,
        exportDate: new Date().toISOString(),
        user: user.name
      };
      
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `conversation-${conversation.id}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting conversation:', error);
    }
  };

  const handleShareConversation = async (conversation: Conversation) => {
    try {
      const shareData = {
        title: conversation.title,
        text: conversation.description || 'Check out this conversation from AI Business Partner',
        url: `${window.location.origin}/conversation/${conversation.id}`
      };
      
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        // Fallback to copying to clipboard
        await navigator.clipboard.writeText(shareData.url);
        alert('Conversation link copied to clipboard!');
      }
    } catch (error) {
      console.error('Error sharing conversation:', error);
    }
  };

  const toggleConversationSelection = (conversationId: string) => {
    setSelectedConversations(prev => 
      prev.includes(conversationId)
        ? prev.filter(id => id !== conversationId)
        : [...prev, conversationId]
    );
  };

  const formatTime = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return 'Yesterday';
    } else if (days < 7) {
      return `${days} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const formatResponseTime = (ms: number): string => {
    if (ms === 0) return 'N/A';
    const seconds = Math.round(ms / 1000);
    return `${seconds}s`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Conversations</h2>
          <button
            onClick={handleNewConversation}
            className="flex items-center px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Chat
          </button>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex gap-2">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All</option>
              <option value="premium">Premium</option>
              <option value="free">Free</option>
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="date">Date</option>
              <option value="title">Title</option>
              <option value="messages">Messages</option>
              <option value="premium">Premium Features</option>
            </select>
            
            <button
              onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
              className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              {sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {showBulkActions && selectedConversations.length > 0 && (
        <div className="p-4 bg-blue-50 border-b border-blue-200">
          <div className="flex items-center justify-between">
            <span className="text-sm text-blue-700">
              {selectedConversations.length} conversation(s) selected
            </span>
            <div className="flex gap-2">
              <button
                onClick={handleBulkDelete}
                className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
              >
                Delete Selected
              </button>
              <button
                onClick={() => {
                  setSelectedConversations([]);
                  setShowBulkActions(false);
                }}
                className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence>
          {filteredConversations.map((conversation) => (
            <motion.div
              key={conversation.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
                currentConversationId === conversation.id ? 'bg-blue-50 border-blue-200' : ''
              }`}
              onClick={() => handleConversationClick(conversation)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-sm font-medium text-gray-900 truncate">
                      {conversation.title}
                    </h3>
                    {conversation.premiumFeaturesUsed > 0 && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        Premium
                      </span>
                    )}
                  </div>
                  
                  {conversation.description && (
                    <p className="text-sm text-gray-500 truncate mb-2">
                      {conversation.description}
                    </p>
                  )}
                  
                  <div className="flex items-center gap-4 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />
                      {conversation.messageCount} messages
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatTime(conversation.lastMessageTime)}
                    </span>
                    <span className="flex items-center gap-1">
                      Avg: {formatResponseTime(conversation.averageResponseTime)}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-1 ml-2">
                  <input
                    type="checkbox"
                    checked={selectedConversations.includes(conversation.id)}
                    onChange={(e) => {
                      e.stopPropagation();
                      toggleConversationSelection(conversation.id);
                      if (!showBulkActions) setShowBulkActions(true);
                    }}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  
                  <div className="relative group">
                    <button
                      onClick={(e) => e.stopPropagation()}
                      className="p-1 rounded hover:bg-gray-200"
                    >
                      <MoreVertical className="w-4 h-4 text-gray-400" />
                    </button>
                    
                    <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                      <div className="py-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleExportConversation(conversation);
                          }}
                          className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Export
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleShareConversation(conversation);
                          }}
                          className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          <Share2 className="w-4 h-4 mr-2" />
                          Share
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteConversation(conversation.id);
                          }}
                          className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {filteredConversations.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <MessageSquare className="w-12 h-12 mb-4 text-gray-300" />
            <p className="text-lg font-medium mb-2">No conversations found</p>
            <p className="text-sm">
              {searchTerm ? 'Try adjusting your search terms' : 'Start a new conversation to get started'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConversationManager; 
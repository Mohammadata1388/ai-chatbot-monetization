import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Message, User, SubscriptionTier } from './types';
import { ChatbotService } from './services/chatbotService';
import { AIService } from './services/aiService';
import { AnalyticsService } from './services/analyticsService';
import { PaymentService } from './services/paymentService';
import { PerformanceService } from './services/performanceService';
import { NotificationService } from './services/notificationService';
import { DatabaseService } from './services/databaseService';
import ChatInterface from './components/ChatInterface';
import AdvancedChatInterface from './components/AdvancedChatInterface';
import PricingSection from './components/PricingSection';
import PaymentModal from './components/PaymentModal';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import VoiceInterface from './components/VoiceInterface';
import FileUpload from './components/FileUpload';
import CollaborationHub from './components/CollaborationHub';
import AIModelManager from './components/AIModelManager';
import SettingsPanel from './components/SettingsPanel';
import ConversationManager from './components/ConversationManager';
import { 
  Sparkles, 
  Crown, 
  Zap, 
  MessageSquare, 
  Users, 
  BarChart3, 
  Settings, 
  Bell,
  Mic,
  Upload,
  Brain,
  FolderOpen,
  Globe,
  Shield,
  Database
} from 'lucide-react';

// Lazy load components for better performance
const AdvancedAnalytics = lazy(() => import('./components/AdvancedAnalytics'));

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentView, setCurrentView] = useState<'chat' | 'pricing' | 'analytics' | 'collaboration' | 'models' | 'settings'>('chat');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isVoiceListening, setIsVoiceListening] = useState(false);
  const [currentModel, setCurrentModel] = useState('gpt-4');
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [currentConversation, setCurrentConversation] = useState<any>(null);
  const [showConversationManager, setShowConversationManager] = useState(false);

  const [user, setUser] = useState<User>({
    id: '1',
    name: 'Demo User',
    email: 'demo@example.com',
    subscription: 'free' as SubscriptionTier,
    preferences: {
      language: 'en',
      tone: 'professional',
      responseLength: 'detailed',
      notifications: true,
      autoSave: true,
      dataCollection: true,
      analytics: true,
      storeHistory: true,
      lazyLoading: true,
      caching: true,
      offlineMode: true,
      theme: 'light',
      fontSize: 'medium',
      animations: true
    },
    usage: {
      messagesSent: 0,
      premiumFeaturesUsed: 0,
      lastActive: new Date(),
      monthlyUsage: 0
    }
  });

  // Initialize services
  const chatbotService = new ChatbotService(user, {});
  const aiService = new AIService(process.env.REACT_APP_OPENAI_API_KEY || '', user);
  const analyticsService = new AnalyticsService(process.env.REACT_APP_API_URL || '');
  const paymentService = new PaymentService(
    process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || '',
    process.env.REACT_APP_API_URL || ''
  );
  const performanceService = new PerformanceService({
    enableLazyLoading: true,
    enableCodeSplitting: true,
    enableCaching: true
  });
  const notificationService = new NotificationService(user);
  const databaseService = new DatabaseService();

  // Initialize PWA features
  useEffect(() => {
    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('SW registered: ', registration);
        })
        .catch((registrationError) => {
          console.log('SW registration failed: ', registrationError);
        });
    }

    // Request notification permission
    notificationService.requestPermission();

    // Send welcome notification
    notificationService.sendWelcomeNotification();

    // Load user data from database
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const savedUser = await databaseService.getUser(user.id);
      if (savedUser) {
        setUser(savedUser);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const handleSendMessage = async (content: string) => {
    setIsLoading(true);
    
    // Track message analytics
    analyticsService.trackMessage(user.id, {
      id: Math.random().toString(36).substr(2, 9),
      content,
      sender: 'user',
      timestamp: new Date(),
      type: 'text'
    }, user.subscription);
    
    try {
      // Add user message to AI service conversation history
      const userMessage: Message = {
        id: Math.random().toString(36).substr(2, 9),
        content,
        sender: 'user',
        timestamp: new Date(),
        type: 'text'
      };
      aiService.addToConversationHistory(userMessage);
      
      // Use AI service for real responses with streaming
      const aiResponse = await aiService.generateResponse(content);
      const response = await chatbotService.generateResponse(content);
      
      // Merge AI response with chatbot response
      const enhancedResponse: Message = {
        ...response,
        content: aiResponse.content,
        metadata: {
          ...response.metadata,
          ...aiResponse.metadata
        }
      };
      
      // Add bot response to conversation history
      aiService.addToConversationHistory(enhancedResponse);
      
      setMessages(prev => [...prev, enhancedResponse]);
      
      // Update user usage
      setUser(prev => ({
        ...prev,
        usage: {
          ...prev.usage,
          messagesSent: prev.usage.messagesSent + 1,
          lastActive: new Date()
        }
      }));

      // Save to database
      await databaseService.saveMessage(userMessage);
      await databaseService.saveMessage(enhancedResponse);
      
      // Send notification if user is not active
      if (document.hidden) {
        notificationService.sendMessageNotification('AI Partner', content.substring(0, 50));
      }
      
    } catch (error) {
      console.error('Error sending message:', error);
      
      // Send error notification
      notificationService.sendErrorNotification('Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceTranscript = (transcript: string) => {
    handleSendMessage(transcript);
  };

  const handleVoiceSpeak = (text: string) => {
    // This would be handled by the VoiceInterface component
    console.log('Speaking:', text);
  };

  const handleFileUpload = (file: File, content: string) => {
    setUploadedFiles(prev => [...prev, file]);
    
    // Send file content to AI for analysis
    const fileMessage = `I've uploaded a file: ${file.name}. Here's the content: ${content.substring(0, 500)}...`;
    handleSendMessage(fileMessage);
  };

  const handleFileRemove = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.name !== fileId));
  };

  const handleModelChange = (modelId: string) => {
    setCurrentModel(modelId);
    notificationService.sendNotification({
      title: 'AI Model Changed',
      body: `Switched to ${modelId}`,
      type: 'system',
      priority: 'normal'
    });
  };

  const handleUserUpdate = (updatedUser: User) => {
    setUser(updatedUser);
    databaseService.updateUser(updatedUser);
  };

  const handleSelectPlan = (planId: string) => {
    setSelectedItem({ type: 'plan', id: planId });
    setShowPaymentModal(true);
  };

  const handleSelectPackage = (packageId: string) => {
    setSelectedItem({ type: 'package', id: packageId });
    setShowPaymentModal(true);
  };

  const handleSelectConsultation = (serviceId: string) => {
    setSelectedItem({ type: 'consultation', id: serviceId });
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = (paymentId: string) => {
    setShowPaymentModal(false);
    setUser(prev => ({
      ...prev,
      subscription: 'premium' as SubscriptionTier
    }));
    
    notificationService.sendPaymentNotification('$29.99', 'completed');
  };

  const handleJoinSession = (sessionId: string) => {
    console.log('Joined session:', sessionId);
  };

  const handleLeaveSession = () => {
    console.log('Left session');
  };

  const navigationItems = [
    { id: 'chat', label: 'Chat', icon: MessageSquare, active: currentView === 'chat' },
    { id: 'collaboration', label: 'Collaboration', icon: Users, active: currentView === 'collaboration' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, active: currentView === 'analytics' },
    { id: 'models', label: 'AI Models', icon: Brain, active: currentView === 'models' },
    { id: 'pricing', label: 'Pricing', icon: Crown, active: currentView === 'pricing' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Sparkles className="w-8 h-8 text-blue-600 mr-3" />
              <h1 className="text-xl font-semibold text-gray-900">AI Business Partner</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowConversationManager(!showConversationManager)}
                className="p-2 text-gray-600 hover:text-gray-800"
              >
                <FolderOpen className="w-5 h-5" />
              </button>
              
              <button
                onClick={() => setShowSettings(true)}
                className="p-2 text-gray-600 hover:text-gray-800"
              >
                <Settings className="w-5 h-5" />
              </button>
              
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600 capitalize">{user.subscription}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex h-screen">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200">
          <nav className="p-4 space-y-2">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as any)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  item.active
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-hidden">
          {currentView === 'chat' && (
            <div className="h-full flex flex-col">
              {/* Voice Interface */}
              <div className="p-4 border-b border-gray-200 bg-white">
                <VoiceInterface
                  onTranscript={handleVoiceTranscript}
                  onSpeak={handleVoiceSpeak}
                  isListening={isVoiceListening}
                  onToggleListening={() => setIsVoiceListening(!isVoiceListening)}
                />
              </div>

              {/* File Upload */}
              <div className="p-4 border-b border-gray-200 bg-white">
                <FileUpload
                  onFileUpload={handleFileUpload}
                  onFileRemove={handleFileRemove}
                />
              </div>

              {/* Chat Interface */}
              <div className="flex-1">
                <AdvancedChatInterface
                  messages={messages}
                  onSendMessage={handleSendMessage}
                  isLoading={isLoading}
                  userSubscription={user.subscription}
                />
              </div>
            </div>
          )}

          {currentView === 'collaboration' && (
            <CollaborationHub
              currentUser={{
                id: user.id,
                name: user.name,
                isOnline: true,
                isTyping: false,
                role: 'member'
              }}
              onJoinSession={handleJoinSession}
              onLeaveSession={handleLeaveSession}
            />
          )}

          {currentView === 'analytics' && (
            <div className="h-full overflow-y-auto p-6">
              <Suspense fallback={<div>Loading analytics...</div>}>
                <AdvancedAnalytics user={user} />
              </Suspense>
            </div>
          )}

          {currentView === 'models' && (
            <div className="h-full overflow-y-auto p-6">
              <AIModelManager
                onModelChange={handleModelChange}
                currentModelId={currentModel}
              />
            </div>
          )}

          {currentView === 'pricing' && (
            <div className="h-full overflow-y-auto">
              <PricingSection
                onSelectPlan={handleSelectPlan}
                onSelectPackage={handleSelectPackage}
                onSelectConsultation={handleSelectConsultation}
                userSubscription={user.subscription}
              />
            </div>
          )}
        </main>

        {/* Conversation Manager Sidebar */}
        {showConversationManager && (
          <aside className="w-80 bg-white border-l border-gray-200">
            <ConversationManager
              user={user}
              onSelectConversation={setCurrentConversation}
              onNewConversation={() => setCurrentConversation(null)}
              currentConversationId={currentConversation?.id}
            />
          </aside>
        )}
      </div>

      {/* Modals */}
      {showPaymentModal && (
        <PaymentModal
          selectedItem={selectedItem}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={handlePaymentSuccess}
          paymentService={paymentService}
        />
      )}

      {showSettings && (
        <SettingsPanel
          user={user}
          onUserUpdate={handleUserUpdate}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
};

export default App; 
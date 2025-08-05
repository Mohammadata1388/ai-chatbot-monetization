export interface Message {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  type: 'text' | 'markdown' | 'code' | 'premium-suggestion';
  metadata?: {
    isPremium?: boolean;
    suggestionType?: 'content' | 'consultation' | 'subscription';
    actionUrl?: string;
  };
}

export interface User {
  id: string;
  name: string;
  email: string;
  subscription: SubscriptionTier;
  preferences: UserPreferences;
  usage: UsageStats;
}

export type SubscriptionTier = 'free' | 'premium' | 'enterprise';

export interface UserPreferences {
  language: 'en' | 'fa';
  tone: 'casual' | 'professional' | 'technical';
  responseLength: 'short' | 'detailed' | 'summary';
  notifications: boolean;
}

export interface UsageStats {
  messagesSent: number;
  premiumFeaturesUsed: number;
  lastActive: Date;
  monthlyUsage: number;
}

export interface PremiumFeature {
  id: string;
  name: string;
  description: string;
  price: number;
  type: 'subscription' | 'one-time' | 'package';
  features: string[];
  popular?: boolean;
}

export interface ContentPackage {
  id: string;
  name: string;
  description: string;
  price: number;
  deliverables: string[];
  examples: string[];
}

export interface ConsultationService {
  id: string;
  name: string;
  description: string;
  duration: number; // in minutes
  price: number;
  category: 'marketing' | 'branding' | 'strategy' | 'technical';
}

export interface ChatbotConfig {
  name: string;
  personality: string;
  capabilities: string[];
  monetizationFeatures: PremiumFeature[];
  contentPackages: ContentPackage[];
  consultationServices: ConsultationService[];
}

export interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'succeeded' | 'failed';
  metadata: Record<string, any>;
}

export interface AnalyticsEvent {
  type: string;
  userId: string;
  timestamp: Date;
  data: Record<string, any>;
} 
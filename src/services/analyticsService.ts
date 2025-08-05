import { User, Message, AnalyticsEvent } from '../types';

export interface UserAnalytics {
  userId: string;
  sessionId: string;
  events: AnalyticsEvent[];
  metrics: {
    totalMessages: number;
    premiumFeaturesUsed: number;
    conversionRate: number;
    averageSessionDuration: number;
    lastActive: Date;
  };
}

export interface ConversionFunnel {
  stage: 'awareness' | 'interest' | 'consideration' | 'purchase';
  count: number;
  conversionRate: number;
}

export class AnalyticsService {
  private apiEndpoint: string;
  private sessionId: string;

  constructor(apiEndpoint: string) {
    this.apiEndpoint = apiEndpoint;
    this.sessionId = this.generateSessionId();
  }

  trackEvent(event: Omit<AnalyticsEvent, 'timestamp'>): void {
    const fullEvent: AnalyticsEvent = {
      ...event,
      timestamp: new Date()
    };

    // Send to analytics service
    this.sendToAnalytics(fullEvent);
    
    // Store locally for offline sync
    this.storeEventLocally(fullEvent);
  }

  trackMessage(userId: string, message: Message, userSubscription: string): void {
    this.trackEvent({
      type: 'message_sent',
      userId,
      data: {
        messageLength: message.content.length,
        messageType: message.type,
        userSubscription,
        hasPremiumSuggestion: !!message.metadata?.isPremium
      }
    });
  }

  trackPremiumSuggestion(userId: string, suggestionType: string, accepted: boolean): void {
    this.trackEvent({
      type: 'premium_suggestion',
      userId,
      data: {
        suggestionType,
        accepted,
        timestamp: new Date().toISOString()
      }
    });
  }

  trackConversion(userId: string, conversionType: 'subscription' | 'package' | 'consultation', amount: number): void {
    this.trackEvent({
      type: 'conversion',
      userId,
      data: {
        conversionType,
        amount,
        currency: 'USD',
        timestamp: new Date().toISOString()
      }
    });
  }

  trackUserEngagement(userId: string, action: string, metadata?: Record<string, any>): void {
    this.trackEvent({
      type: 'user_engagement',
      userId,
      data: {
        action,
        sessionId: this.sessionId,
        ...metadata
      }
    });
  }

  async getUserAnalytics(userId: string): Promise<UserAnalytics> {
    try {
      const response = await fetch(`${this.apiEndpoint}/analytics/user/${userId}`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch user analytics:', error);
      return this.getDefaultAnalytics(userId);
    }
  }

  async getConversionFunnel(): Promise<ConversionFunnel[]> {
    try {
      const response = await fetch(`${this.apiEndpoint}/analytics/funnel`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch conversion funnel:', error);
      return [];
    }
  }

  async getRevenueMetrics(): Promise<{
    totalRevenue: number;
    monthlyRecurringRevenue: number;
    averageOrderValue: number;
    conversionRate: number;
  }> {
    try {
      const response = await fetch(`${this.apiEndpoint}/analytics/revenue`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch revenue metrics:', error);
      return {
        totalRevenue: 0,
        monthlyRecurringRevenue: 0,
        averageOrderValue: 0,
        conversionRate: 0
      };
    }
  }

  private async sendToAnalytics(event: AnalyticsEvent): Promise<void> {
    try {
      await fetch(`${this.apiEndpoint}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(event)
      });
    } catch (error) {
      console.error('Failed to send analytics event:', error);
    }
  }

  private storeEventLocally(event: AnalyticsEvent): void {
    const storedEvents = JSON.parse(localStorage.getItem('analytics_events') || '[]');
    storedEvents.push(event);
    localStorage.setItem('analytics_events', JSON.stringify(storedEvents.slice(-100))); // Keep last 100 events
  }

  private generateSessionId(): string {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }

  private getDefaultAnalytics(userId: string): UserAnalytics {
    return {
      userId,
      sessionId: this.sessionId,
      events: [],
      metrics: {
        totalMessages: 0,
        premiumFeaturesUsed: 0,
        conversionRate: 0,
        averageSessionDuration: 0,
        lastActive: new Date()
      }
    };
  }
} 
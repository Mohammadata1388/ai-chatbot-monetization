import { Message, User, PremiumFeature, ContentPackage, ConsultationService } from '../types';

export class ChatbotService {
  private context: Message[] = [];
  private user: User;
  private config: any;

  constructor(user: User, config: any) {
    this.user = user;
    this.config = config;
  }

  async generateResponse(userMessage: string): Promise<Message> {
    // Add user message to context
    const userMsg: Message = {
      id: this.generateId(),
      content: userMessage,
      sender: 'user',
      timestamp: new Date(),
      type: 'text'
    };
    this.context.push(userMsg);

    // Analyze message for monetization opportunities
    const monetizationOpportunity = this.analyzeForMonetization(userMessage);
    
    // Generate AI response
    const aiResponse = await this.generateAIResponse(userMessage);
    
    // Create bot message
    const botMessage: Message = {
      id: this.generateId(),
      content: aiResponse,
      sender: 'bot',
      timestamp: new Date(),
      type: 'text'
    };

    // Add premium suggestion if opportunity detected
    if (monetizationOpportunity && this.user.subscription === 'free') {
      botMessage.metadata = {
        isPremium: true,
        suggestionType: monetizationOpportunity.type,
        actionUrl: monetizationOpportunity.actionUrl
      };
    }

    this.context.push(botMessage);
    return botMessage;
  }

  private async generateAIResponse(userMessage: string): Promise<string> {
    // Simulate AI response generation
    // In a real implementation, this would call an AI API
    const responses = [
      "I'd be happy to help you with that! Let me provide some insights...",
      "That's an interesting question. Here's what I think...",
      "Based on your request, I can offer several approaches...",
      "Great question! Let me break this down for you...",
      "I understand what you're looking for. Here's my recommendation..."
    ];

    // Add contextual responses based on keywords
    if (userMessage.toLowerCase().includes('marketing')) {
      return "Marketing is crucial for business growth! I can help you develop strategies, create content, or analyze your current approach. Would you like me to create a custom marketing plan for your business?";
    }

    if (userMessage.toLowerCase().includes('content')) {
      return "Content creation is my specialty! I can help you with social media posts, blog articles, email sequences, and more. I offer premium content packages that include 10+ pieces of custom content tailored to your brand.";
    }

    if (userMessage.toLowerCase().includes('brand')) {
      return "Brand development is essential for standing out in today's market. I can help you define your brand voice, create brand guidelines, or develop a comprehensive branding strategy. Would you like a 30-minute brand consultation?";
    }

    return responses[Math.floor(Math.random() * responses.length)];
  }

  private analyzeForMonetization(message: string): any {
    const lowerMessage = message.toLowerCase();
    
    // Content creation opportunities
    if (lowerMessage.includes('content') || lowerMessage.includes('post') || lowerMessage.includes('social media')) {
      return {
        type: 'content',
        actionUrl: '/premium/content-packages',
        message: 'I can create custom content packages for your brand!'
      };
    }

    // Consultation opportunities
    if (lowerMessage.includes('strategy') || lowerMessage.includes('plan') || lowerMessage.includes('consultation')) {
      return {
        type: 'consultation',
        actionUrl: '/premium/consultations',
        message: 'Get expert advice with a personalized consultation!'
      };
    }

    // Premium subscription opportunities
    if (lowerMessage.includes('advanced') || lowerMessage.includes('detailed') || lowerMessage.includes('analysis')) {
      return {
        type: 'subscription',
        actionUrl: '/premium/subscription',
        message: 'Upgrade to Premium for advanced features and unlimited access!'
      };
    }

    return null;
  }

  getPremiumFeatures(): PremiumFeature[] {
    return [
      {
        id: 'premium-monthly',
        name: 'Premium Monthly',
        description: 'Unlimited access to all features',
        price: 29.99,
        type: 'subscription',
        features: [
          'Unlimited AI conversations',
          'Advanced content generation',
          'Priority support',
          'Custom integrations'
        ]
      },
      {
        id: 'premium-yearly',
        name: 'Premium Yearly',
        description: 'Best value with 2 months free',
        price: 299.99,
        type: 'subscription',
        features: [
          'All monthly features',
          '2 months free',
          'Exclusive content',
          'Early access to new features'
        ],
        popular: true
      }
    ];
  }

  getContentPackages(): ContentPackage[] {
    return [
      {
        id: 'social-media-package',
        name: 'Social Media Package',
        description: '10 custom social media posts for your brand',
        price: 99.99,
        deliverables: [
          '10 Instagram/Facebook posts',
          '5 Twitter threads',
          '3 LinkedIn articles',
          'Content calendar'
        ],
        examples: [
          'Product showcase posts',
          'Behind-the-scenes content',
          'Educational content'
        ]
      },
      {
        id: 'email-sequence',
        name: 'Email Sequence',
        description: 'Complete email marketing sequence',
        price: 149.99,
        deliverables: [
          'Welcome series (5 emails)',
          'Nurture sequence (10 emails)',
          'Sales sequence (7 emails)',
          'Email templates'
        ],
        examples: [
          'Onboarding emails',
          'Educational content',
          'Promotional offers'
        ]
      }
    ];
  }

  getConsultationServices(): ConsultationService[] {
    return [
      {
        id: 'marketing-consultation',
        name: 'Marketing Strategy Consultation',
        description: '30-minute session to review and improve your marketing strategy',
        duration: 30,
        price: 199.99,
        category: 'marketing'
      },
      {
        id: 'brand-consultation',
        name: 'Brand Development Session',
        description: '45-minute deep dive into your brand positioning and voice',
        duration: 45,
        price: 299.99,
        category: 'branding'
      },
      {
        id: 'technical-consultation',
        name: 'Technical Implementation',
        description: '60-minute session for technical setup and optimization',
        duration: 60,
        price: 399.99,
        category: 'technical'
      }
    ];
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  getContext(): Message[] {
    return this.context;
  }

  clearContext(): void {
    this.context = [];
  }
} 
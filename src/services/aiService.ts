import { Message, User } from '../types';

export interface AIResponse {
  content: string;
  metadata?: {
    confidence: number;
    premiumOpportunities?: string[];
    sentiment?: 'positive' | 'negative' | 'neutral';
    responseType?: 'general' | 'marketing' | 'content' | 'consultation';
    suggestedActions?: string[];
  };
}

export interface StreamingResponse {
  content: string;
  isComplete: boolean;
  metadata?: AIResponse['metadata'];
}

export class AIService {
  private apiKey: string;
  private user: User;
  private conversationHistory: Message[] = [];

  constructor(apiKey: string, user: User) {
    this.apiKey = apiKey;
    this.user = user;
  }

  async generateResponse(userMessage: string): Promise<AIResponse> {
    try {
      const systemPrompt = this.buildSystemPrompt();
      
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            { role: 'system', content: systemPrompt },
            ...this.conversationHistory.slice(-10).map(msg => ({
              role: msg.sender === 'user' ? 'user' : 'assistant',
              content: msg.content
            })),
            { role: 'user', content: userMessage }
          ],
          temperature: 0.7,
          max_tokens: 1000,
          presence_penalty: 0.1,
          frequency_penalty: 0.1
        })
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || '';
      
      return {
        content,
        metadata: this.analyzeResponse(content, userMessage)
      };
    } catch (error) {
      console.error('AI Service Error:', error);
      return this.getFallbackResponse(userMessage);
    }
  }

  async generateStreamingResponse(
    userMessage: string, 
    onChunk: (chunk: StreamingResponse) => void
  ): Promise<void> {
    try {
      const systemPrompt = this.buildSystemPrompt();
      
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            { role: 'system', content: systemPrompt },
            ...this.conversationHistory.slice(-10).map(msg => ({
              role: msg.sender === 'user' ? 'user' : 'assistant',
              content: msg.content
            })),
            { role: 'user', content: userMessage }
          ],
          temperature: 0.7,
          max_tokens: 1000,
          stream: true
        })
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulatedContent = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') {
                onChunk({
                  content: accumulatedContent,
                  isComplete: true,
                  metadata: this.analyzeResponse(accumulatedContent, userMessage)
                });
                return;
              }

              try {
                const parsed = JSON.parse(data);
                const content = parsed.choices?.[0]?.delta?.content || '';
                if (content) {
                  accumulatedContent += content;
                  onChunk({
                    content: accumulatedContent,
                    isComplete: false
                  });
                }
              } catch (e) {
                // Skip invalid JSON
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Streaming AI Service Error:', error);
      onChunk({
        content: this.getFallbackResponse(userMessage).content,
        isComplete: true
      });
    }
  }

  private buildSystemPrompt(): string {
    const toneInstructions = {
      casual: 'Use a friendly, conversational tone with emojis and casual language.',
      professional: 'Maintain a professional, business-focused tone with clear structure.',
      technical: 'Use technical terminology and detailed explanations with examples.'
    };

    return `You are an intelligent AI business partner with expertise in marketing, content creation, brand development, and business strategy.

User Profile:
- Subscription: ${this.user.subscription}
- Preferred tone: ${this.user.preferences.tone}
- Language: ${this.user.preferences.language}
- Response length: ${this.user.preferences.responseLength}

Tone Instructions: ${toneInstructions[this.user.preferences.tone as keyof typeof toneInstructions]}

Capabilities:
- Marketing strategy and analysis
- Content creation (social media, blogs, emails)
- Brand development and positioning
- Business consultation and advice
- Technical implementation guidance

Monetization Strategy:
- Identify premium opportunities naturally in conversation
- Suggest relevant content packages when appropriate
- Offer consultations for complex business needs
- Provide value while highlighting premium features

Response Guidelines:
- Match user's preferred tone and language
- Provide actionable, specific advice
- Include relevant examples and case studies
- Identify monetization opportunities subtly
- Use markdown formatting for better readability
- Keep responses ${this.user.preferences.responseLength === 'short' ? 'concise' : 'detailed'}

Premium Features to Highlight:
- Content packages for social media and email marketing
- Expert consultations for strategy and branding
- Advanced analytics and reporting
- Custom integrations and automation`;
  }

  private analyzeResponse(content: string, userMessage: string): AIResponse['metadata'] {
    const analysis: AIResponse['metadata'] = {
      confidence: 0.8,
      premiumOpportunities: [],
      sentiment: 'neutral',
      responseType: 'general',
      suggestedActions: []
    };

    if (!analysis.premiumOpportunities) analysis.premiumOpportunities = [];
    if (!analysis.suggestedActions) analysis.suggestedActions = [];

    const lowerContent = content.toLowerCase();
    const lowerUserMessage = userMessage.toLowerCase();

    // Analyze response type
    if (lowerContent.includes('marketing') || lowerUserMessage.includes('marketing')) {
      analysis.responseType = 'marketing';
      analysis.premiumOpportunities.push('marketing_consultation');
      analysis.suggestedActions.push('Create marketing strategy', 'Analyze current campaigns');
    }

    if (lowerContent.includes('content') || lowerContent.includes('social media') || lowerUserMessage.includes('content')) {
      analysis.responseType = 'content';
      analysis.premiumOpportunities.push('content_package');
      analysis.suggestedActions.push('Generate social media posts', 'Create blog articles');
    }

    if (lowerContent.includes('brand') || lowerUserMessage.includes('brand')) {
      analysis.responseType = 'consultation';
      analysis.premiumOpportunities.push('brand_consultation');
      analysis.suggestedActions.push('Brand development session', 'Brand voice definition');
    }

    // Analyze sentiment
    const positiveWords = ['great', 'excellent', 'amazing', 'perfect', 'successful'];
    const negativeWords = ['problem', 'issue', 'challenge', 'difficult', 'struggle'];
    
    const positiveCount = positiveWords.filter(word => lowerContent.includes(word)).length;
    const negativeCount = negativeWords.filter(word => lowerContent.includes(word)).length;
    
    if (positiveCount > negativeCount) analysis.sentiment = 'positive';
    else if (negativeCount > positiveCount) analysis.sentiment = 'negative';

    // Adjust confidence based on response quality
    if (content.length > 200 && analysis.suggestedActions.length > 0) {
      analysis.confidence = 0.9;
    }

    return analysis;
  }

  private getFallbackResponse(userMessage: string): AIResponse {
    const fallbackResponses = [
      "I understand your question. Let me provide some insights based on my expertise in business strategy and marketing.",
      "That's an interesting point. Based on my experience with similar situations, here's what I recommend...",
      "I'd be happy to help you with that. Let me share some strategies that have worked well for other businesses."
    ];

    return {
      content: fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)],
      metadata: { 
        confidence: 0.5, 
        sentiment: 'neutral',
        responseType: 'general'
      }
    };
  }

  addToConversationHistory(message: Message): void {
    this.conversationHistory.push(message);
    // Keep only last 20 messages to manage memory
    if (this.conversationHistory.length > 20) {
      this.conversationHistory = this.conversationHistory.slice(-20);
    }
  }

  clearConversationHistory(): void {
    this.conversationHistory = [];
  }
} 
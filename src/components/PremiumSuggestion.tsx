import React from 'react';
import { Crown, ArrowRight, Sparkles } from 'lucide-react';

interface PremiumSuggestionProps {
  type: 'content' | 'consultation' | 'subscription';
  actionUrl?: string;
}

const PremiumSuggestion: React.FC<PremiumSuggestionProps> = ({ type, actionUrl }) => {
  const getSuggestionContent = () => {
    switch (type) {
      case 'content':
        return {
          title: 'Create Custom Content',
          description: 'Get 10+ pieces of custom content tailored to your brand',
          price: '$99.99',
          features: ['Social media posts', 'Blog articles', 'Email sequences']
        };
      case 'consultation':
        return {
          title: 'Expert Consultation',
          description: 'Get personalized advice from our AI experts',
          price: '$199.99',
          features: ['30-minute session', 'Strategy review', 'Action plan']
        };
      case 'subscription':
        return {
          title: 'Upgrade to Premium',
          description: 'Unlock unlimited access to all features',
          price: '$29.99/month',
          features: ['Unlimited conversations', 'Advanced features', 'Priority support']
        };
      default:
        return {
          title: 'Premium Feature',
          description: 'Unlock advanced capabilities',
          price: 'Starting at $29.99',
          features: ['Advanced AI', 'Custom solutions', 'Priority support']
        };
    }
  };

  const content = getSuggestionContent();

  return (
    <div className="mt-3 ml-4 max-w-md">
      <div className="bg-gradient-to-r from-secondary-50 to-primary-50 border border-secondary-200 rounded-xl p-4">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-gradient-to-r from-secondary-500 to-primary-500 rounded-full flex items-center justify-center">
              <Crown className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="font-semibold text-gray-900">{content.title}</h3>
              <span className="premium-badge text-xs">Premium</span>
            </div>
            <p className="text-sm text-gray-600 mb-3">{content.description}</p>
            <div className="space-y-1 mb-3">
              {content.features.map((feature, index) => (
                <div key={index} className="flex items-center space-x-2 text-xs text-gray-600">
                  <Sparkles className="w-3 h-3 text-secondary-500" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-primary-600">{content.price}</span>
              <button className="btn-premium text-xs px-4 py-2">
                Learn More
                <ArrowRight className="w-3 h-3 ml-1" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PremiumSuggestion; 
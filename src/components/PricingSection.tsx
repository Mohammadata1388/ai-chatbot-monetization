import React from 'react';
import { Crown, Check, Star, Zap, MessageSquare, Users } from 'lucide-react';
import { PremiumFeature, ContentPackage, ConsultationService } from '../types';

interface PricingSectionProps {
  premiumFeatures: PremiumFeature[];
  contentPackages: ContentPackage[];
  consultationServices: ConsultationService[];
  onSelectPlan: (planId: string) => void;
  onSelectPackage: (packageId: string) => void;
  onSelectConsultation: (serviceId: string) => void;
}

const PricingSection: React.FC<PricingSectionProps> = ({
  premiumFeatures,
  contentPackages,
  consultationServices,
  onSelectPlan,
  onSelectPackage,
  onSelectConsultation
}) => {
  return (
    <div className="bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your <span className="text-gradient">Growth Path</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Unlock advanced AI capabilities and expert services to accelerate your business growth
          </p>
        </div>

        {/* Premium Subscriptions */}
        <div className="mb-16">
          <h3 className="text-2xl font-semibold text-gray-900 mb-8 text-center">Premium Subscriptions</h3>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {premiumFeatures.map((feature) => (
              <div
                key={feature.id}
                className={`pricing-card ${feature.popular ? 'featured' : ''}`}
              >
                {feature.popular && (
                  <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-secondary-500 to-primary-500 text-white text-center py-2 text-sm font-medium">
                    <Star className="w-4 h-4 inline mr-1" />
                    Most Popular
                  </div>
                )}
                <div className="text-center">
                  <h4 className="text-2xl font-bold text-gray-900 mb-2">{feature.name}</h4>
                  <p className="text-gray-600 mb-6">{feature.description}</p>
                  <div className="text-4xl font-bold text-primary-600 mb-8">
                    ${feature.price}
                    {feature.type === 'subscription' && <span className="text-lg text-gray-500">/month</span>}
                  </div>
                  <ul className="space-y-3 mb-8 text-left">
                    {feature.features.map((feat, index) => (
                      <li key={index} className="flex items-center space-x-3">
                        <Check className="w-5 h-5 text-success-500 flex-shrink-0" />
                        <span className="text-gray-700">{feat}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => onSelectPlan(feature.id)}
                    className={`w-full py-3 px-6 rounded-xl font-medium transition-all duration-200 ${
                      feature.popular
                        ? 'btn-premium'
                        : 'btn-primary'
                    }`}
                  >
                    {feature.popular ? (
                      <>
                        <Crown className="w-4 h-4 inline mr-2" />
                        Get Started
                      </>
                    ) : (
                      'Choose Plan'
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Content Packages */}
        <div className="mb-16">
          <h3 className="text-2xl font-semibold text-gray-900 mb-8 text-center">Content Creation Packages</h3>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {contentPackages.map((pkg) => (
              <div key={pkg.id} className="feature-card">
                <div className="flex items-center space-x-3 mb-4">
                  <MessageSquare className="w-6 h-6 text-primary-500" />
                  <h4 className="text-xl font-semibold text-gray-900">{pkg.name}</h4>
                </div>
                <p className="text-gray-600 mb-4">{pkg.description}</p>
                <div className="text-3xl font-bold text-primary-600 mb-6">${pkg.price}</div>
                
                <div className="mb-6">
                  <h5 className="font-semibold text-gray-900 mb-3">What you'll get:</h5>
                  <ul className="space-y-2">
                    {pkg.deliverables.map((item, index) => (
                      <li key={index} className="flex items-center space-x-2 text-sm text-gray-700">
                        <Check className="w-4 h-4 text-success-500 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mb-6">
                  <h5 className="font-semibold text-gray-900 mb-3">Examples:</h5>
                  <div className="flex flex-wrap gap-2">
                    {pkg.examples.map((example, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-xs"
                      >
                        {example}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => onSelectPackage(pkg.id)}
                  className="btn-primary w-full"
                >
                  Get This Package
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Consultation Services */}
        <div>
          <h3 className="text-2xl font-semibold text-gray-900 mb-8 text-center">Expert Consultations</h3>
          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {consultationServices.map((service) => (
              <div key={service.id} className="feature-card">
                <div className="flex items-center space-x-3 mb-4">
                  <Users className="w-6 h-6 text-secondary-500" />
                  <h4 className="text-lg font-semibold text-gray-900">{service.name}</h4>
                </div>
                <p className="text-gray-600 mb-4">{service.description}</p>
                <div className="flex items-center justify-between mb-6">
                  <div className="text-2xl font-bold text-secondary-600">${service.price}</div>
                  <div className="text-sm text-gray-500">{service.duration} min</div>
                </div>
                <div className="mb-6">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    service.category === 'marketing' ? 'bg-blue-100 text-blue-700' :
                    service.category === 'branding' ? 'bg-purple-100 text-purple-700' :
                    service.category === 'strategy' ? 'bg-green-100 text-green-700' :
                    'bg-orange-100 text-orange-700'
                  }`}>
                    {service.category.charAt(0).toUpperCase() + service.category.slice(1)}
                  </span>
                </div>
                <button
                  onClick={() => onSelectConsultation(service.id)}
                  className="btn-secondary w-full"
                >
                  Book Consultation
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingSection; 
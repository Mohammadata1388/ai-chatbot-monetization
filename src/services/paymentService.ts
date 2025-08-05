import { loadStripe, Stripe } from '@stripe/stripe-js';
import { PaymentIntent } from '../types';

export interface PaymentMethod {
  id: string;
  type: 'card' | 'bank_account' | 'sepa_debit';
  card?: {
    brand: string;
    last4: string;
    exp_month: number;
    exp_year: number;
  };
  billing_details?: {
    name: string;
    email: string;
    address?: {
      line1: string;
      line2?: string;
      city: string;
      state: string;
      postal_code: string;
      country: string;
    };
  };
}

export interface PaymentOptions {
  amount: number;
  currency: string;
  description: string;
  metadata: Record<string, any>;
  customer_email?: string;
  payment_method_types?: string[];
}

export interface PaymentResult {
  success: boolean;
  paymentIntent?: PaymentIntent;
  error?: {
    code: string;
    message: string;
    type: 'validation_error' | 'card_error' | 'api_error' | 'authentication_error';
  };
}

export class PaymentService {
  private stripe: Stripe | null = null;
  private apiUrl: string;
  private isInitialized = false;

  constructor(publishableKey: string, apiUrl: string) {
    this.apiUrl = apiUrl;
    this.initializeStripe(publishableKey);
  }

  private async initializeStripe(publishableKey: string): Promise<void> {
    try {
      this.stripe = await loadStripe(publishableKey);
      this.isInitialized = true;
      console.log('Stripe initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Stripe:', error);
      throw new Error('Payment service initialization failed');
    }
  }

  async createPaymentIntent(options: PaymentOptions): Promise<PaymentResult> {
    if (!this.isInitialized || !this.stripe) {
      return {
        success: false,
        error: {
          code: 'stripe_not_initialized',
          message: 'Payment service not initialized',
          type: 'api_error'
        }
      };
    }

    try {
      const response = await fetch(`${this.apiUrl}/create-payment-intent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: options.amount,
          currency: options.currency,
          description: options.description,
          metadata: options.metadata,
          customer_email: options.customer_email,
          payment_method_types: options.payment_method_types || ['card']
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          success: false,
          error: {
            code: errorData.code || 'payment_intent_creation_failed',
            message: errorData.message || 'Failed to create payment intent',
            type: 'api_error'
          }
        };
      }

      const data = await response.json();
      return {
        success: true,
        paymentIntent: data.paymentIntent
      };
    } catch (error) {
      console.error('Payment intent creation error:', error);
      return {
        success: false,
        error: {
          code: 'network_error',
          message: 'Network error occurred',
          type: 'api_error'
        }
      };
    }
  }

  async confirmPayment(
    paymentIntentId: string,
    paymentMethodId: string,
    billingDetails?: any
  ): Promise<PaymentResult> {
    if (!this.isInitialized || !this.stripe) {
      return {
        success: false,
        error: {
          code: 'stripe_not_initialized',
          message: 'Payment service not initialized',
          type: 'api_error'
        }
      };
    }

    try {
      const { error, paymentIntent } = await this.stripe.confirmCardPayment(
        paymentIntentId,
        {
          payment_method: paymentMethodId,
          billing_details: billingDetails
        }
      );

      if (error) {
        return {
          success: false,
          error: {
            code: error.code || 'payment_confirmation_failed',
            message: error.message || 'Payment confirmation failed',
            type: error.type as any
          }
        };
      }

      return {
        success: true,
        paymentIntent: paymentIntent as PaymentIntent
      };
    } catch (error) {
      console.error('Payment confirmation error:', error);
      return {
        success: false,
        error: {
          code: 'confirmation_error',
          message: 'Payment confirmation failed',
          type: 'api_error'
        }
      };
    }
  }

  async createSubscription(
    customerId: string,
    priceId: string,
    paymentMethodId?: string
  ): Promise<PaymentResult> {
    try {
      const response = await fetch(`${this.apiUrl}/create-subscription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer_id: customerId,
          price_id: priceId,
          payment_method_id: paymentMethodId
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          success: false,
          error: {
            code: errorData.code || 'subscription_creation_failed',
            message: errorData.message || 'Failed to create subscription',
            type: 'api_error'
          }
        };
      }

      const data = await response.json();
      return {
        success: true,
        paymentIntent: data.subscription
      };
    } catch (error) {
      console.error('Subscription creation error:', error);
      return {
        success: false,
        error: {
          code: 'subscription_error',
          message: 'Subscription creation failed',
          type: 'api_error'
        }
      };
    }
  }

  async cancelSubscription(subscriptionId: string): Promise<PaymentResult> {
    try {
      const response = await fetch(`${this.apiUrl}/cancel-subscription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscription_id: subscriptionId
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          success: false,
          error: {
            code: errorData.code || 'subscription_cancellation_failed',
            message: errorData.message || 'Failed to cancel subscription',
            type: 'api_error'
          }
        };
      }

      return {
        success: true
      };
    } catch (error) {
      console.error('Subscription cancellation error:', error);
      return {
        success: false,
        error: {
          code: 'cancellation_error',
          message: 'Subscription cancellation failed',
          type: 'api_error'
        }
      };
    }
  }

  async getPaymentMethods(customerId: string): Promise<PaymentMethod[]> {
    try {
      const response = await fetch(`${this.apiUrl}/payment-methods/${customerId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch payment methods');
      }

      const data = await response.json();
      return data.payment_methods || [];
    } catch (error) {
      console.error('Get payment methods error:', error);
      return [];
    }
  }

  async addPaymentMethod(
    customerId: string,
    paymentMethodId: string
  ): Promise<PaymentResult> {
    try {
      const response = await fetch(`${this.apiUrl}/add-payment-method`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer_id: customerId,
          payment_method_id: paymentMethodId
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          success: false,
          error: {
            code: errorData.code || 'payment_method_attachment_failed',
            message: errorData.message || 'Failed to add payment method',
            type: 'api_error'
          }
        };
      }

      return {
        success: true
      };
    } catch (error) {
      console.error('Add payment method error:', error);
      return {
        success: false,
        error: {
          code: 'attachment_error',
          message: 'Failed to add payment method',
          type: 'api_error'
        }
      };
    }
  }

  async createCustomer(email: string, name?: string): Promise<string | null> {
    try {
      const response = await fetch(`${this.apiUrl}/create-customer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          name
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create customer');
      }

      const data = await response.json();
      return data.customer_id;
    } catch (error) {
      console.error('Create customer error:', error);
      return null;
    }
  }

  validatePaymentMethod(paymentMethod: any): boolean {
    if (!paymentMethod) return false;
    
    // Basic validation
    if (paymentMethod.type === 'card') {
      return !!(paymentMethod.card?.last4 && paymentMethod.card?.exp_month && paymentMethod.card?.exp_year);
    }
    
    return true;
  }

  formatAmount(amount: number, currency: string = 'usd'): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
      minimumFractionDigits: 2,
    }).format(amount / 100);
  }

  getStripe(): Stripe | null {
    return this.stripe;
  }

  isReady(): boolean {
    return this.isInitialized && this.stripe !== null;
  }
} 
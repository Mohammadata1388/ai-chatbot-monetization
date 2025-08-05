import React, { useState, useEffect } from 'react';
import { User, AnalyticsData } from '../types';
import { DatabaseService } from '../services/databaseService';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  DollarSign, 
  MessageSquare, 
  Clock,
  Calendar,
  Filter,
  Download,
  RefreshCw,
  Eye,
  EyeOff
} from 'lucide-react';

interface AdvancedAnalyticsProps {
  user: User;
}

interface AnalyticsMetrics {
  totalMessages: number;
  totalConversations: number;
  averageResponseTime: number;
  premiumFeaturesUsed: number;
  revenue: number;
  userEngagement: number;
  conversionRate: number;
  retentionRate: number;
}

const AdvancedAnalytics: React.FC<AdvancedAnalyticsProps> = ({ user }) => {
  const [metrics, setMetrics] = useState<AnalyticsMetrics>({
    totalMessages: 0,
    totalConversations: 0,
    averageResponseTime: 0,
    premiumFeaturesUsed: 0,
    revenue: 0,
    userEngagement: 0,
    conversionRate: 0,
    retentionRate: 0
  });
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [isLoading, setIsLoading] = useState(true);
  const [showDetailedMetrics, setShowDetailedMetrics] = useState(false);

  const databaseService = new DatabaseService();

  useEffect(() => {
    loadAnalytics();
  }, [user.id, timeRange]);

  const loadAnalytics = async () => {
    try {
      setIsLoading(true);
      const analyticsData = await databaseService.getAnalytics(user.id);
      const calculatedMetrics = calculateMetrics(analyticsData);
      setMetrics(calculatedMetrics);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateMetrics = (data: AnalyticsData[]): AnalyticsMetrics => {
    const totalMessages = data.filter(d => d.type === 'message').length;
    const totalConversations = data.filter(d => d.type === 'conversation').length;
    const premiumFeatures = data.filter(d => d.type === 'premium_feature').length;
    
    const responseTimes = data
      .filter(d => d.type === 'response_time')
      .map(d => d.value as number);
    
    const averageResponseTime = responseTimes.length > 0 
      ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length 
      : 0;

    const revenue = data
      .filter(d => d.type === 'payment')
      .reduce((sum, d) => sum + (d.value as number), 0);

    return {
      totalMessages,
      totalConversations,
      averageResponseTime,
      premiumFeaturesUsed: premiumFeatures,
      revenue,
      userEngagement: totalMessages / Math.max(totalConversations, 1),
      conversionRate: 0,
      retentionRate: 0
    };
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatTime = (seconds: number): string => {
    if (seconds < 60) return `${Math.round(seconds)}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.round(seconds % 60);
    return `${minutes}m ${remainingSeconds}s`;
  };

  const MetricCard: React.FC<{
    title: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
  }> = ({ title, value, icon, color }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
          <p className="text-gray-600">Track your chatbot performance and business metrics</p>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <button onClick={loadAnalytics} className="p-2 text-gray-600 hover:text-gray-800">
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Messages"
          value={metrics.totalMessages.toLocaleString()}
          icon={<MessageSquare className="w-6 h-6 text-blue-600" />}
          color="bg-blue-100"
        />
        <MetricCard
          title="Conversations"
          value={metrics.totalConversations.toLocaleString()}
          icon={<Users className="w-6 h-6 text-green-600" />}
          color="bg-green-100"
        />
        <MetricCard
          title="Avg Response Time"
          value={formatTime(metrics.averageResponseTime)}
          icon={<Clock className="w-6 h-6 text-yellow-600" />}
          color="bg-yellow-100"
        />
        <MetricCard
          title="Revenue"
          value={formatCurrency(metrics.revenue)}
          icon={<DollarSign className="w-6 h-6 text-purple-600" />}
          color="bg-purple-100"
        />
      </div>

      {showDetailedMetrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Premium Features"
            value={metrics.premiumFeaturesUsed}
            icon={<BarChart3 className="w-6 h-6 text-indigo-600" />}
            color="bg-indigo-100"
          />
          <MetricCard
            title="User Engagement"
            value={`${metrics.userEngagement.toFixed(1)}`}
            icon={<TrendingUp className="w-6 h-6 text-pink-600" />}
            color="bg-pink-100"
          />
        </div>
      )}
    </div>
  );
};

export default AdvancedAnalytics; 
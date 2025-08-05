import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Activity, 
  Target,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  MousePointer,
  MessageSquare,
  Crown
} from 'lucide-react';
import { motion } from 'framer-motion';

interface AnalyticsData {
  totalUsers: number;
  activeUsers: number;
  totalRevenue: number;
  monthlyRecurringRevenue: number;
  conversionRate: number;
  averageOrderValue: number;
  totalMessages: number;
  premiumSubscriptions: number;
  topFeatures: Array<{
    name: string;
    usage: number;
    growth: number;
  }>;
  conversionFunnel: Array<{
    stage: string;
    count: number;
    conversionRate: number;
  }>;
  revenueByMonth: Array<{
    month: string;
    revenue: number;
  }>;
}

interface AnalyticsDashboardProps {
  data: AnalyticsData;
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ data }) => {
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d'>('30d');
  const [selectedMetric, setSelectedMetric] = useState<string>('revenue');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const getGrowthColor = (growth: number) => {
    return growth >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const getGrowthIcon = (growth: number) => {
    return growth >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />;
  };

  const MetricCard: React.FC<{
    title: string;
    value: string | number;
    change?: number;
    icon: React.ReactNode;
    color: string;
  }> = ({ title, value, change, icon, color }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl p-6 shadow-soft border border-gray-200"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {change !== undefined && (
            <div className={`flex items-center mt-2 ${getGrowthColor(change)}`}>
              {getGrowthIcon(change)}
              <span className="text-sm font-medium ml-1">
                {Math.abs(change)}%
              </span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          {icon}
        </div>
      </div>
    </motion.div>
  );

  const ChartCard: React.FC<{
    title: string;
    children: React.ReactNode;
  }> = ({ title, children }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl p-6 shadow-soft border border-gray-200"
    >
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      {children}
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics Dashboard</h1>
          <p className="text-gray-600">Monitor your business performance and user engagement</p>
        </div>

        {/* Period Selector */}
        <div className="flex items-center space-x-4 mb-6">
          <div className="flex bg-white rounded-lg p-1 shadow-soft border border-gray-200">
            {(['7d', '30d', '90d'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  selectedPeriod === period
                    ? 'bg-primary-500 text-white'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {period === '7d' ? '7 Days' : period === '30d' ? '30 Days' : '90 Days'}
              </button>
            ))}
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Total Users"
            value={formatNumber(data.totalUsers)}
            change={12.5}
            icon={<Users className="w-6 h-6 text-white" />}
            color="bg-blue-500"
          />
          <MetricCard
            title="Active Users"
            value={formatNumber(data.activeUsers)}
            change={8.2}
            icon={<Activity className="w-6 h-6 text-white" />}
            color="bg-green-500"
          />
          <MetricCard
            title="Total Revenue"
            value={formatCurrency(data.totalRevenue)}
            change={15.3}
            icon={<DollarSign className="w-6 h-6 text-white" />}
            color="bg-purple-500"
          />
          <MetricCard
            title="MRR"
            value={formatCurrency(data.monthlyRecurringRevenue)}
            change={22.1}
            icon={<TrendingUp className="w-6 h-6 text-white" />}
            color="bg-orange-500"
          />
        </div>

        {/* Secondary Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <MetricCard
            title="Conversion Rate"
            value={`${data.conversionRate}%`}
            change={-2.1}
            icon={<Target className="w-6 h-6 text-white" />}
            color="bg-indigo-500"
          />
          <MetricCard
            title="Avg Order Value"
            value={formatCurrency(data.averageOrderValue)}
            change={5.7}
            icon={<DollarSign className="w-6 h-6 text-white" />}
            color="bg-teal-500"
          />
          <MetricCard
            title="Premium Subscriptions"
            value={formatNumber(data.premiumSubscriptions)}
            change={18.4}
            icon={<Crown className="w-6 h-6 text-white" />}
            color="bg-yellow-500"
          />
        </div>

        {/* Charts and Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Top Features */}
          <ChartCard title="Top Features Usage">
            <div className="space-y-4">
              {data.topFeatures.map((feature, index) => (
                <div key={feature.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                      <span className="text-primary-600 font-semibold text-sm">
                        {index + 1}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{feature.name}</p>
                      <p className="text-sm text-gray-600">{formatNumber(feature.usage)} uses</p>
                    </div>
                  </div>
                  <div className={`flex items-center ${getGrowthColor(feature.growth)}`}>
                    {getGrowthIcon(feature.growth)}
                    <span className="text-sm font-medium ml-1">
                      {Math.abs(feature.growth)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </ChartCard>

          {/* Conversion Funnel */}
          <ChartCard title="Conversion Funnel">
            <div className="space-y-4">
              {data.conversionFunnel.map((stage, index) => (
                <div key={stage.stage} className="relative">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700 capitalize">
                      {stage.stage}
                    </span>
                    <span className="text-sm text-gray-600">
                      {formatNumber(stage.count)} ({stage.conversionRate}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-primary-500 to-secondary-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${stage.conversionRate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>

        {/* Revenue Chart */}
        <ChartCard title="Revenue Trend">
          <div className="h-64 flex items-end space-x-2">
            {data.revenueByMonth.map((month, index) => {
              const maxRevenue = Math.max(...data.revenueByMonth.map(m => m.revenue));
              const height = (month.revenue / maxRevenue) * 100;
              
              return (
                <div key={month.month} className="flex-1 flex flex-col items-center">
                  <div className="text-xs text-gray-600 mb-2">{month.month}</div>
                  <div
                    className="w-full bg-gradient-to-t from-primary-500 to-secondary-500 rounded-t-lg transition-all duration-300 hover:opacity-80"
                    style={{ height: `${height}%` }}
                  />
                  <div className="text-xs text-gray-600 mt-2">
                    {formatCurrency(month.revenue)}
                  </div>
                </div>
              );
            })}
          </div>
        </ChartCard>

        {/* Engagement Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white rounded-xl p-6 shadow-soft border border-gray-200">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Eye className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Page Views</p>
                <p className="text-2xl font-bold text-gray-900">45.2K</p>
              </div>
            </div>
            <div className="flex items-center text-green-600">
              <ArrowUpRight className="w-4 h-4 mr-1" />
              <span className="text-sm font-medium">+12.3%</span>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-soft border border-gray-200">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <MousePointer className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Interactions</p>
                <p className="text-2xl font-bold text-gray-900">12.8K</p>
              </div>
            </div>
            <div className="flex items-center text-green-600">
              <ArrowUpRight className="w-4 h-4 mr-1" />
              <span className="text-sm font-medium">+8.7%</span>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-soft border border-gray-200">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <MessageSquare className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Messages</p>
                <p className="text-2xl font-bold text-gray-900">{formatNumber(data.totalMessages)}</p>
              </div>
            </div>
            <div className="flex items-center text-green-600">
              <ArrowUpRight className="w-4 h-4 mr-1" />
              <span className="text-sm font-medium">+15.2%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard; 
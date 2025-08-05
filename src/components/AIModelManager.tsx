import React, { useState } from 'react';
import { Brain, Settings, Zap, Clock, CheckCircle, AlertCircle } from 'lucide-react';

interface AIModel {
  id: string;
  name: string;
  provider: string;
  version: string;
  capabilities: string[];
  costPerToken: number;
  maxTokens: number;
  isActive: boolean;
  performance: {
    responseTime: number;
    accuracy: number;
    reliability: number;
  };
}

interface AIModelManagerProps {
  onModelChange: (modelId: string) => void;
  currentModelId: string;
}

const AIModelManager: React.FC<AIModelManagerProps> = ({
  onModelChange,
  currentModelId
}) => {
  const [selectedModel, setSelectedModel] = useState(currentModelId);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const models: AIModel[] = [
    {
      id: 'gpt-4',
      name: 'GPT-4',
      provider: 'OpenAI',
      version: '4.0',
      capabilities: ['Text Generation', 'Code Analysis', 'Creative Writing', 'Problem Solving'],
      costPerToken: 0.03,
      maxTokens: 8192,
      isActive: true,
      performance: {
        responseTime: 2.5,
        accuracy: 95,
        reliability: 98
      }
    },
    {
      id: 'gpt-3.5-turbo',
      name: 'GPT-3.5 Turbo',
      provider: 'OpenAI',
      version: '3.5',
      capabilities: ['Text Generation', 'Code Analysis', 'Creative Writing'],
      costPerToken: 0.002,
      maxTokens: 4096,
      isActive: true,
      performance: {
        responseTime: 1.8,
        accuracy: 88,
        reliability: 95
      }
    },
    {
      id: 'claude-3',
      name: 'Claude 3',
      provider: 'Anthropic',
      version: '3.0',
      capabilities: ['Text Generation', 'Analysis', 'Reasoning', 'Safety'],
      costPerToken: 0.015,
      maxTokens: 100000,
      isActive: false,
      performance: {
        responseTime: 3.2,
        accuracy: 92,
        reliability: 97
      }
    },
    {
      id: 'gemini-pro',
      name: 'Gemini Pro',
      provider: 'Google',
      version: '1.0',
      capabilities: ['Text Generation', 'Multimodal', 'Reasoning'],
      costPerToken: 0.01,
      maxTokens: 32768,
      isActive: false,
      performance: {
        responseTime: 2.8,
        accuracy: 90,
        reliability: 94
      }
    }
  ];

  const handleModelChange = (modelId: string) => {
    setSelectedModel(modelId);
    onModelChange(modelId);
  };

  const getPerformanceColor = (value: number) => {
    if (value >= 90) return 'text-green-600';
    if (value >= 80) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getPerformanceIcon = (value: number) => {
    if (value >= 90) return <CheckCircle className="w-4 h-4 text-green-500" />;
    if (value >= 80) return <AlertCircle className="w-4 h-4 text-yellow-500" />;
    return <AlertCircle className="w-4 h-4 text-red-500" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">AI Model Management</h2>
          <p className="text-gray-600">Configure and manage AI models for optimal performance</p>
        </div>
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
        >
          <Settings className="w-4 h-4" />
          Advanced
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {models.map((model) => (
          <div
            key={model.id}
            className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
              selectedModel === model.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => handleModelChange(model.id)}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-blue-600" />
                <div>
                  <h3 className="font-medium text-gray-900">{model.name}</h3>
                  <p className="text-xs text-gray-500">{model.provider} v{model.version}</p>
                </div>
              </div>
              {model.isActive && (
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Response Time</span>
                <span className="font-medium">{model.performance.responseTime}s</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Accuracy</span>
                <div className="flex items-center gap-1">
                  {getPerformanceIcon(model.performance.accuracy)}
                  <span className={`font-medium ${getPerformanceColor(model.performance.accuracy)}`}>
                    {model.performance.accuracy}%
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Reliability</span>
                <div className="flex items-center gap-1">
                  {getPerformanceIcon(model.performance.reliability)}
                  <span className={`font-medium ${getPerformanceColor(model.performance.reliability)}`}>
                    {model.performance.reliability}%
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-gray-200">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Cost per 1K tokens</span>
                <span className="font-medium">${model.costPerToken}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Max tokens</span>
                <span className="font-medium">{model.maxTokens.toLocaleString()}</span>
              </div>
            </div>

            {showAdvanced && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Capabilities</h4>
                <div className="flex flex-wrap gap-1">
                  {model.capabilities.map((capability, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                    >
                      {capability}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {showAdvanced && (
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Advanced Configuration</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Temperature
              </label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                defaultValue="0.7"
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Focused</span>
                <span>Balanced</span>
                <span>Creative</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Response Length
              </label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                <option value="short">Short (100-200 words)</option>
                <option value="medium" selected>Medium (200-500 words)</option>
                <option value="long">Long (500+ words)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Context Window
              </label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                <option value="small">Small (2K tokens)</option>
                <option value="medium" selected>Medium (4K tokens)</option>
                <option value="large">Large (8K+ tokens)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Response Style
              </label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                <option value="professional">Professional</option>
                <option value="casual" selected>Casual</option>
                <option value="technical">Technical</option>
                <option value="creative">Creative</option>
              </select>
            </div>
          </div>
        </div>
      )}

      <div className="bg-blue-50 p-4 rounded-lg">
        <div className="flex items-center gap-2 mb-2">
          <Zap className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-medium text-blue-900">Performance Tips</h3>
        </div>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Use GPT-4 for complex reasoning and analysis tasks</li>
          <li>• Use GPT-3.5 Turbo for faster, cost-effective responses</li>
          <li>• Adjust temperature for more focused or creative outputs</li>
          <li>• Monitor token usage to optimize costs</li>
        </ul>
      </div>
    </div>
  );
};

export default AIModelManager; 
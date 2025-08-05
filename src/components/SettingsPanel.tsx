import React, { useState } from 'react';
import { User } from '../types';
import { 
  Settings, 
  Bell, 
  Shield, 
  Zap, 
  Palette, 
  Database,
  CreditCard,
  User as UserIcon,
  Download,
  Trash2
} from 'lucide-react';

interface SettingsPanelProps {
  user: User;
  onUserUpdate: (user: User) => void;
  onClose: () => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({
  user,
  onUserUpdate,
  onClose
}) => {
  const [activeSection, setActiveSection] = useState('preferences');

  const handlePreferenceChange = (key: string, value: any) => {
    const updatedUser = {
      ...user,
      preferences: {
        ...user.preferences,
        [key]: value
      }
    };
    onUserUpdate(updatedUser);
  };

  const sections = [
    { id: 'preferences', title: 'Preferences', icon: <UserIcon className="w-5 h-5" /> },
    { id: 'notifications', title: 'Notifications', icon: <Bell className="w-5 h-5" /> },
    { id: 'privacy', title: 'Privacy & Security', icon: <Shield className="w-5 h-5" /> },
    { id: 'performance', title: 'Performance', icon: <Zap className="w-5 h-5" /> },
    { id: 'appearance', title: 'Appearance', icon: <Palette className="w-5 h-5" /> },
    { id: 'data', title: 'Data Management', icon: <Database className="w-5 h-5" /> },
    { id: 'billing', title: 'Billing & Subscription', icon: <CreditCard className="w-5 h-5" /> }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[80vh] flex">
        {/* Sidebar */}
        <div className="w-64 border-r border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Settings</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">×</button>
          </div>

          <nav className="space-y-2">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full flex items-center px-3 py-2 text-sm rounded-lg transition-colors ${
                  activeSection === section.id
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {section.icon}
                <span className="ml-3">{section.title}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-2xl">
            {activeSection === 'preferences' && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">Chat Preferences</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
                    <select
                      value={user.preferences.language}
                      onChange={(e) => handlePreferenceChange('language', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="en">English</option>
                      <option value="fa">Persian</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Response Tone</label>
                    <select
                      value={user.preferences.tone}
                      onChange={(e) => handlePreferenceChange('tone', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="professional">Professional</option>
                      <option value="casual">Casual</option>
                      <option value="friendly">Friendly</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Response Length</label>
                    <select
                      value={user.preferences.responseLength}
                      onChange={(e) => handlePreferenceChange('responseLength', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="brief">Brief</option>
                      <option value="detailed">Detailed</option>
                      <option value="comprehensive">Comprehensive</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'notifications' && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">Notification Settings</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Push Notifications</label>
                      <p className="text-xs text-gray-500">Receive notifications for important events</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={user.preferences.notifications}
                      onChange={(e) => handlePreferenceChange('notifications', e.target.checked)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'data' && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">Data Management</h3>
                <div className="space-y-4">
                  <button className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
                    <Download className="w-4 h-4 mr-2" />
                    Export All Data
                  </button>
                  <button className="flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear All Data
                  </button>
                </div>
              </div>
            )}

            {activeSection === 'billing' && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-gray-900">Billing & Subscription</h3>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Current Plan</h4>
                      <p className="text-sm text-gray-500 capitalize">{user.subscription}</p>
                    </div>
                    <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
                      Upgrade
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel; 
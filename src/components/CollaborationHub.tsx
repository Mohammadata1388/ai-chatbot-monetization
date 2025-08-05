import React, { useState, useEffect } from 'react';
import { Users, UserPlus, MessageSquare, Lock, Unlock } from 'lucide-react';

interface CollaborationUser {
  id: string;
  name: string;
  isOnline: boolean;
  isTyping: boolean;
  role: 'owner' | 'admin' | 'member';
}

interface CollaborationSession {
  id: string;
  name: string;
  description: string;
  isPublic: boolean;
  participants: CollaborationUser[];
  messages: any[];
}

interface CollaborationHubProps {
  currentUser: CollaborationUser;
  onJoinSession: (sessionId: string) => void;
  onLeaveSession: () => void;
}

const CollaborationHub: React.FC<CollaborationHubProps> = ({
  currentUser,
  onJoinSession,
  onLeaveSession
}) => {
  const [sessions, setSessions] = useState<CollaborationSession[]>([]);
  const [currentSession, setCurrentSession] = useState<CollaborationSession | null>(null);
  const [messageInput, setMessageInput] = useState('');

  useEffect(() => {
    const mockSessions: CollaborationSession[] = [
      {
        id: '1',
        name: 'Marketing Strategy',
        description: 'Collaborative marketing session',
        isPublic: true,
        participants: [
          { id: '1', name: 'John Doe', isOnline: true, isTyping: false, role: 'owner' },
          { id: '2', name: 'Jane Smith', isOnline: true, isTyping: true, role: 'admin' }
        ],
        messages: []
      }
    ];
    setSessions(mockSessions);
  }, []);

  const handleJoinSession = (session: CollaborationSession) => {
    setCurrentSession(session);
    onJoinSession(session.id);
  };

  const handleLeaveSession = () => {
    setCurrentSession(null);
    onLeaveSession();
  };

  const handleSendMessage = () => {
    if (!messageInput.trim() || !currentSession) return;
    setMessageInput('');
  };

  return (
    <div className="h-full flex">
      <div className="w-80 border-r border-gray-200 bg-gray-50 p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Sessions</h2>
          <button className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
            <UserPlus className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          {sessions.map((session) => (
            <div
              key={session.id}
              className={`p-3 rounded-lg cursor-pointer transition-colors ${
                currentSession?.id === session.id
                  ? 'bg-blue-100 border border-blue-200'
                  : 'bg-white hover:bg-gray-50 border border-gray-200'
              }`}
              onClick={() => handleJoinSession(session)}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-900">{session.name}</h3>
                {session.isPublic ? <Unlock className="w-4 h-4 text-gray-400" /> : <Lock className="w-4 h-4 text-gray-400" />}
              </div>
              <p className="text-xs text-gray-500 mb-2">{session.description}</p>
              <div className="flex items-center gap-1">
                <Users className="w-3 h-3 text-gray-400" />
                <span className="text-xs text-gray-500">{session.participants.length} participants</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {currentSession ? (
        <div className="flex-1 flex flex-col">
          <div className="p-4 border-b border-gray-200 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">{currentSession.name}</h2>
                <p className="text-sm text-gray-500">{currentSession.description}</p>
              </div>
              <button
                onClick={handleLeaveSession}
                className="px-3 py-1 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                Leave
              </button>
            </div>
          </div>

          <div className="flex-1 p-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Type your message..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleSendMessage}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                <MessageSquare className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Active Session</h3>
            <p className="text-gray-500">Join a session to start collaborating</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CollaborationHub; 
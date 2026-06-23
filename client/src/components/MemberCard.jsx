import { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function MemberCard({ member, groupId, onLiked }) {
  const { token, user } = useAuth();
  const [liking, setLiking] = useState(false);
  const isSelf = member.id === user.id;

  const handleLike = async () => {
    if (liking || isSelf) return;
    setLiking(true);
    try {
      await api.post(`/groups/${groupId}/like`, { to_user_id: member.id }, token);
      onLiked(member.id);
    } catch (err) {
      alert(err.message);
    } finally {
      setLiking(false);
    }
  };

  const days = member.quit_days !== null ? member.quit_days : 0;
  const hasQuit = member.quit_days !== null;

  return (
    <div className="bg-white rounded-xl p-3 md:p-4 shadow-sm border border-gray-100 flex items-center justify-between">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className={`w-10 h-10 md:w-11 md:h-11 rounded-full flex items-center justify-center text-white font-medium text-sm flex-shrink-0
          ${hasQuit ? 'bg-green-500' : 'bg-gray-400'}`}>
          {member.nickname[0]}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-800 truncate">{member.nickname}</span>
            {isSelf && <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded flex-shrink-0">我</span>}
          </div>
          <div className="flex items-center gap-2 text-sm mt-0.5">
            {hasQuit ? (
              <span className="text-green-600 font-medium">{days} 天</span>
            ) : (
              <span className="text-gray-400">尚未开始</span>
            )}
            <span className="text-pink-500">❤️ {member.total_likes}</span>
          </div>
        </div>
      </div>
      {!isSelf && (
        <button onClick={handleLike} disabled={liking}
          className="flex-shrink-0 px-4 py-2.5 md:px-3 md:py-1.5 bg-pink-50 text-pink-600 rounded-lg hover:bg-pink-100 disabled:opacity-50 transition-colors text-sm font-medium active:bg-pink-200">
          {liking ? '...' : '+1'}
        </button>
      )}
    </div>
  );
}

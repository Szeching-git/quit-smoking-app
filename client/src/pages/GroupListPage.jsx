import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import GroupCard from '../components/GroupCard';
import JoinGroupModal from '../components/JoinGroupModal';

export default function GroupListPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showJoin, setShowJoin] = useState(false);

  const fetchGroups = () => {
    api.get('/groups/my', token)
      .then(data => setGroups(data.groups))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchGroups(); }, [token]);

  const handleJoined = (groupId) => {
    setShowJoin(false);
    navigate(`/groups/${groupId}`);
  };

  if (loading) return <div className="text-center text-gray-400 py-20">加载中...</div>;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-800">👥 我的互助小组</h1>
          <p className="text-gray-500 mt-1 text-sm">和小伙伴们一起戒烟，互相鼓励</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowJoin(true)}
            className="flex-1 sm:flex-none px-4 py-3 sm:py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium active:bg-green-200">
            + 加入小组
          </button>
          <button onClick={() => navigate('/groups/create')}
            className="flex-1 sm:flex-none px-4 py-3 sm:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium active:bg-blue-800">
            + 创建小组
          </button>
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl shadow-sm">
          <div className="text-5xl mb-4">👥</div>
          <p className="text-gray-500 mb-4">还没有加入任何小组</p>
          <p className="text-gray-400 text-sm">创建一个小组或输入邀请码加入</p>
        </div>
      ) : (
        <div className="space-y-3">
          {groups.map(g => <GroupCard key={g.id} group={g} />)}
        </div>
      )}

      {showJoin && <JoinGroupModal onClose={() => setShowJoin(false)} onJoined={handleJoined} />}
    </div>
  );
}

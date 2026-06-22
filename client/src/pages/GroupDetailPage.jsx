import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import MemberCard from '../components/MemberCard';
import LikeFeed from '../components/LikeFeed';

export default function GroupDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [likes, setLikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [groupData, likesData] = await Promise.all([
        api.get(`/groups/${id}`, token),
        api.get(`/groups/${id}/likes`, token),
      ]);
      setGroup(groupData.group);
      setMembers(groupData.members);
      setLikes(likesData.likes);
    } catch (err) {
      alert(err.message);
      navigate('/groups');
    } finally {
      setLoading(false);
    }
  }, [id, token, navigate]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleLiked = () => { fetchData(); };

  const copyInviteCode = () => {
    if (group?.invite_code) {
      navigator.clipboard.writeText(group.invite_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) return <div className="text-center text-gray-400 py-20">加载中...</div>;
  if (!group) return null;

  return (
    <div className="space-y-6">
      {/* Group header */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <button onClick={() => navigate('/groups')} className="text-gray-400 hover:text-gray-600 mb-3 block">&larr; 返回</button>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-800">{group.name}</h1>
            <p className="text-gray-500 text-sm mt-1">
              {group.member_count} 位成员
            </p>
          </div>
          <button onClick={copyInviteCode}
            className="px-4 py-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors text-sm">
            {copied ? '✅ 已复制' : `📋 ${group.invite_code}`}
          </button>
        </div>
      </div>

      {/* Like feed */}
      <div className="bg-white rounded-xl p-5 shadow-sm">
        <h3 className="text-sm font-medium text-gray-500 mb-3">💚 今日点赞动态</h3>
        <LikeFeed likes={likes} />
      </div>

      {/* Members */}
      <div>
        <h3 className="text-sm font-medium text-gray-500 mb-3">👥 群成员（按戒烟天数排序）</h3>
        <div className="space-y-2">
          {members.map((m, i) => (
            <MemberCard key={m.id} member={m} groupId={id} onLiked={handleLiked} />
          ))}
        </div>
      </div>

      <p className="text-center text-xs text-gray-400 py-2">每天可为每位成员点赞一次，互相鼓励吧！</p>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import Timeline from '../components/Timeline';

export default function HealthPage() {
  const { token } = useAuth();
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/health/timeline', token)
      .then(data => setMilestones(data.milestones))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <div className="text-center text-gray-400 py-20">加载中...</div>;

  return (
    <div>
      <div className="mb-4 md:mb-6">
        <h1 className="text-xl md:text-2xl font-bold text-gray-800">📖 戒烟身体恢复时间线</h1>
        <p className="text-gray-500 mt-1 text-sm md:text-base">了解戒烟后身体的每一个积极变化</p>
      </div>
      {milestones.length > 0 ? <Timeline milestones={milestones} /> : (
        <p className="text-center text-gray-400 py-10">暂无数据</p>
      )}
    </div>
  );
}

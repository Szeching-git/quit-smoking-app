import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import DaysCounter from '../components/DaysCounter';
import MilestoneProgress from '../components/MilestoneProgress';
import HealthStageCard from '../components/HealthStageCard';

export default function DashboardPage() {
  const { token } = useAuth();
  const [record, setRecord] = useState(null);
  const [days, setDays] = useState(0);
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRelapse, setShowRelapse] = useState(false);
  const [note, setNote] = useState('');
  const [showStartModal, setShowStartModal] = useState(false);
  const [quitDate, setQuitDate] = useState(new Date().toISOString().split('T')[0]);

  const fetchData = useCallback(async () => {
    try {
      const [recordData, healthData] = await Promise.all([
        api.get('/records/current', token),
        api.get('/health/timeline', token),
      ]);
      setRecord(recordData.record);
      setDays(recordData.days);
      setMilestones(healthData.milestones);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleStart = async () => {
    await api.post('/records/start', { quit_date: quitDate }, token);
    setShowStartModal(false);
    fetchData();
  };

  const handleRelapse = async () => {
    await api.post('/records/relapse', { note }, token);
    setShowRelapse(false);
    setNote('');
    fetchData();
  };

  // Find current health milestone
  const currentMilestone = milestones.reduce((best, m) => {
    const daysMap = {
      '20分钟': 0, '8小时': 0.3, '24小时': 1, '48小时': 2, '72小时': 3,
      '2周-3个月': 14, '1-9个月': 30, '1年': 365, '5年': 1825, '10年': 3650, '15年': 5475
    };
    const mDays = daysMap[m.time_label] || 0;
    return days >= mDays && mDays >= (daysMap[best.time_label] || 0) ? m : best;
  }, milestones[0]);

  if (loading) return <div className="text-center text-gray-400 py-20">加载中...</div>;

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl md:rounded-2xl shadow-sm p-4 md:p-8 text-center">
        {record ? (
          <>
            <DaysCounter days={days} quitDate={record.quit_date} />
            <MilestoneProgress days={days} />
            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-4 md:mt-6">
              <button onClick={() => setShowRelapse(true)}
                className="w-full sm:w-auto px-6 py-3 md:py-2.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium text-sm active:bg-red-200">
                记录复吸
              </button>
              <button onClick={() => { setQuitDate(record.quit_date); setShowStartModal(true); }}
                className="w-full sm:w-auto px-6 py-3 md:py-2.5 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors font-medium text-sm active:bg-gray-200">
                修改日期
              </button>
            </div>
          </>
        ) : (
          <div className="py-8 md:py-12">
            <div className="text-6xl mb-4">🚬</div>
            <h2 className="text-xl font-medium text-gray-700 mb-2">还没有戒烟记录</h2>
            <p className="text-gray-400 mb-6">下定决心，今天就开始吧！</p>
            <button onClick={() => setShowStartModal(true)}
              className="w-full sm:w-auto px-8 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors text-lg active:bg-blue-800">
              开始戒烟
            </button>
          </div>
        )}
      </div>

      {/* Current health stage */}
      {record && <HealthStageCard milestone={currentMilestone} />}

      {/* Relapse Modal - full screen on mobile */}
      {showRelapse && (
        <div className="fixed inset-0 bg-black/40 flex items-end md:items-center justify-center z-20 p-0 md:p-4" onClick={() => setShowRelapse(false)}>
          <div className="bg-white rounded-t-2xl md:rounded-2xl p-6 max-w-sm w-full shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="w-10 h-1 bg-gray-300 rounded-full mx-auto mb-4 md:hidden" />
            <h3 className="text-lg font-medium mb-4">😔 记录复吸</h3>
            <p className="text-gray-500 text-sm mb-4">别灰心，戒烟是一个过程，重新开始就好！</p>
            <textarea value={note} onChange={e => setNote(e.target.value)}
              placeholder="可以说说原因（选填）"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none mb-4 resize-none"
              rows={3}
            />
            <div className="flex gap-3">
              <button onClick={() => setShowRelapse(false)}
                className="flex-1 py-3 md:py-2.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors active:bg-gray-300">取消</button>
              <button onClick={handleRelapse}
                className="flex-1 py-3 md:py-2.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors active:bg-red-700">确认复吸</button>
            </div>
          </div>
        </div>
      )}

      {/* Start Date Modal - full screen on mobile */}
      {showStartModal && (
        <div className="fixed inset-0 bg-black/40 flex items-end md:items-center justify-center z-20 p-0 md:p-4" onClick={() => setShowStartModal(false)}>
          <div className="bg-white rounded-t-2xl md:rounded-2xl p-6 max-w-sm w-full shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="w-10 h-1 bg-gray-300 rounded-full mx-auto mb-4 md:hidden" />
            <h3 className="text-lg font-medium mb-2">设置戒烟开始日期</h3>
            <p className="text-gray-500 text-sm mb-4">如果你已经戒了几天，可以填写实际开始的日期</p>
            <input type="date" value={quitDate} onChange={e => setQuitDate(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none mb-4"
              max={new Date().toISOString().split('T')[0]}
            />
            <div className="flex gap-3">
              <button onClick={() => setShowStartModal(false)}
                className="flex-1 py-3 md:py-2.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors active:bg-gray-300">取消</button>
              <button onClick={handleStart}
                className="flex-1 py-3 md:py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors active:bg-blue-800">确定</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

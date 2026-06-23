import { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function JoinGroupModal({ onClose, onJoined }) {
  const { token } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleJoin = async () => {
    if (!code.trim()) return;
    setError('');
    setLoading(true);
    try {
      const data = await api.post('/groups/join', { invite_code: code.trim() }, token);
      onJoined(data.group_id);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-end md:items-center justify-center z-20 p-0 md:p-4" onClick={onClose}>
      <div className="bg-white rounded-t-2xl md:rounded-2xl p-6 max-w-sm w-full shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="w-10 h-1 bg-gray-300 rounded-full mx-auto mb-4 md:hidden" />
        <h3 className="text-lg font-medium mb-2">加入互助小组</h3>
        <p className="text-gray-500 text-sm mb-4">输入管理员分享的6位邀请码</p>
        <input
          type="text" value={code} onChange={e => setCode(e.target.value.toUpperCase())}
          placeholder="输入邀请码" maxLength={6}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none mb-4 text-center text-lg font-mono tracking-widest uppercase"
        />
        {error && <p className="text-red-500 text-sm mb-4 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 py-3 md:py-2.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors active:bg-gray-300">取消</button>
          <button onClick={handleJoin} disabled={loading || !code.trim()}
            className="flex-1 py-3 md:py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors active:bg-blue-800">
            {loading ? '加入中...' : '加入'}
          </button>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function CreateGroupPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.post('/groups', { name, description }, token);
      setResult(data.group);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="max-w-lg mx-auto text-center py-8 md:py-12">
        <div className="bg-white rounded-xl md:rounded-2xl p-6 md:p-8 shadow-sm">
          <div className="text-4xl md:text-5xl mb-4">🎉</div>
          <h2 className="text-lg md:text-xl font-bold text-gray-800 mb-2">小组创建成功！</h2>
          <p className="text-gray-500 text-sm md:text-base mb-6">将邀请码分享给想要加入的朋友</p>
          <div className="bg-gray-50 rounded-xl p-6 mb-6">
            <p className="text-sm text-gray-500 mb-2">小组邀请码</p>
            <p className="text-2xl md:text-3xl font-mono font-bold text-blue-600 tracking-widest">{result.invite_code}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={() => navigate(`/groups/${result.id}`)}
              className="w-full sm:w-auto px-6 py-3 md:py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors active:bg-blue-800">
              进入小组
            </button>
            <button onClick={() => navigate('/groups')}
              className="w-full sm:w-auto px-6 py-3 md:py-2.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors active:bg-gray-300">
              返回列表
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-xl md:text-2xl font-bold text-gray-800 mb-2">创建互助小组</h1>
      <p className="text-gray-500 text-sm md:text-base mb-4 md:mb-6">创建一个小组，邀请志同道合的朋友一起戒烟</p>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl md:rounded-2xl p-4 md:p-6 shadow-sm space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">小组名称 *</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)}
            placeholder="如：一起戒烟第1组"
            className="w-full px-4 py-3 md:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-base" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">小组简介</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)}
            placeholder="写一段话鼓励大家吧..."
            className="w-full px-4 py-3 md:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none text-base" rows={3} />
        </div>
        {error && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
        <button type="submit" disabled={loading || !name.trim()}
          className="w-full py-3 md:py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors font-medium text-base active:bg-blue-800">
          {loading ? '创建中...' : '创建小组'}
        </button>
      </form>
    </div>
  );
}

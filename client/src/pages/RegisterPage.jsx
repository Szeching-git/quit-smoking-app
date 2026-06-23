import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', password: '', confirmPassword: '', nickname: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      return setError('两次密码输入不一致');
    }
    setLoading(true);
    try {
      await register(form.username, form.password, form.nickname);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const update = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-green-50 px-4 py-6">
      <div className="max-w-md w-full bg-white rounded-xl md:rounded-2xl shadow-lg p-6 md:p-8">
        <div className="text-center mb-6 md:mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800">🚬 戒烟吧</h1>
          <p className="text-gray-500 mt-1 md:mt-2 text-sm md:text-base">注册账号，开始你的戒烟之旅</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {['username', 'password', 'confirmPassword', 'nickname'].map(field => (
            <div key={field}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {field === 'username' ? '用户名' : field === 'password' ? '密码' : field === 'confirmPassword' ? '确认密码' : '昵称'}
              </label>
              <input
                type={field.includes('password') ? 'password' : 'text'}
                value={form[field]} onChange={update(field)}
                className="w-full px-4 py-3 md:py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-base"
                placeholder={field === 'confirmPassword' ? '再次输入密码' : `请输入${field === 'username' ? '用户名' : field === 'password' ? '密码' : field === 'nickname' ? '昵称' : ''}`}
                required
              />
            </div>
          ))}
          {error && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full bg-green-600 text-white py-3 md:py-2.5 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 transition-colors active:bg-green-800 text-base"
          >
            {loading ? '注册中...' : '注册'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-4 md:mt-6">
          已有账号？
          <Link to="/login" className="text-blue-600 hover:underline ml-1 font-medium">立即登录</Link>
        </p>
      </div>
    </div>
  );
}

import { useNavigate } from 'react-router-dom';

export default function GroupCard({ group }) {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate(`/groups/${group.id}`)}
      className="bg-white rounded-xl p-4 md:p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer active:bg-gray-50"
    >
      <div className="flex justify-between items-start gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="font-medium text-gray-800 truncate">{group.name}</h3>
          {group.description && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{group.description}</p>}
        </div>
        <span className="flex-shrink-0 text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
          {group.member_count} 人
        </span>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span className="text-xs text-gray-400">邀请码：</span>
        <code className="text-xs bg-gray-100 px-2 py-0.5 rounded text-blue-600 font-mono">{group.invite_code}</code>
      </div>
    </div>
  );
}

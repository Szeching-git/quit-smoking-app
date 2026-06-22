export default function HealthStageCard({ milestone }) {
  if (!milestone) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <p className="text-gray-500 text-center py-4">开始戒烟后，这里将展示你当前的身体恢复情况</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-green-100">
      <div className="flex items-center gap-2 mb-3">
        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
          {milestone.time_label}
        </span>
        <h3 className="font-medium text-gray-800">{milestone.description}</h3>
      </div>
      <p className="text-gray-600 text-sm leading-relaxed">{milestone.details}</p>
    </div>
  );
}

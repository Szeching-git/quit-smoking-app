const MILESTONES = [
  { days: 0, label: '开始', color: 'bg-gray-300' },
  { days: 1, label: '1天', color: 'bg-green-400' },
  { days: 7, label: '1周', color: 'bg-green-500' },
  { days: 30, label: '1月', color: 'bg-green-500' },
  { days: 90, label: '3月', color: 'bg-green-600' },
  { days: 365, label: '1年', color: 'bg-green-600' },
  { days: 1825, label: '5年', color: 'bg-green-700' },
  { days: 3650, label: '10年', color: 'bg-green-700' },
];

export default function MilestoneProgress({ days }) {
  const maxDays = MILESTONES[MILESTONES.length - 1].days;
  const progress = Math.min(100, (days / maxDays) * 100);

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <h3 className="text-sm font-medium text-gray-500 mb-4">戒烟里程碑</h3>
      <div className="relative pt-6">
        {/* Progress bar background */}
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-green-400 to-green-600 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, progress)}%` }}
          />
        </div>
        {/* Milestone markers */}
        <div className="flex justify-between mt-2">
          {MILESTONES.map((m, i) => {
            const reached = days >= m.days;
            return (
              <div key={i} className="text-center" style={{ width: '1px' }}>
                <div className={`w-3 h-3 rounded-full mx-auto -mt-[18px] ${reached ? m.color : 'bg-gray-300'} ring-2 ring-white`} />
                <span className={`text-xs mt-1 block ${reached ? 'text-green-700 font-medium' : 'text-gray-400'}`}>
                  {m.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

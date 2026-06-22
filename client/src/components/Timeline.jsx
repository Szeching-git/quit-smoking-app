export default function Timeline({ milestones }) {
  return (
    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-green-200" />
      <div className="space-y-6">
        {milestones.map((m, i) => (
          <div key={m.id} className="relative flex gap-6">
            {/* Dot */}
            <div className={`relative z-10 flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-lg
              ${i < 5 ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
              {i + 1}
            </div>
            {/* Content */}
            <div className="bg-white rounded-xl p-5 shadow-sm flex-1 border border-gray-100">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                  {m.time_label}
                </span>
                <h3 className="font-medium text-gray-800">{m.description}</h3>
              </div>
              <p className="text-gray-600 text-sm leading-relaxed">{m.details}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

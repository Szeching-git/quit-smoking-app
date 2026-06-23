export default function Timeline({ milestones }) {
  return (
    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-5 md:left-6 top-0 bottom-0 w-0.5 bg-green-200" />
      <div className="space-y-4 md:space-y-6">
        {milestones.map((m, i) => (
          <div key={m.id} className="relative flex gap-4 md:gap-6">
            {/* Dot */}
            <div className={`relative z-10 flex-shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-sm md:text-lg
              ${i < 5 ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
              {i + 1}
            </div>
            {/* Content */}
            <div className="bg-white rounded-xl p-4 md:p-5 shadow-sm flex-1 border border-gray-100 min-w-0">
              <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-2 mb-2">
                <span className="self-start px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium whitespace-nowrap">
                  {m.time_label}
                </span>
                <h3 className="font-medium text-gray-800 text-sm md:text-base">{m.description}</h3>
              </div>
              <p className="text-gray-600 text-xs md:text-sm leading-relaxed">{m.details}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

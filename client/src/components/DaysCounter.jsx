export default function DaysCounter({ days, quitDate }) {
  return (
    <div className="text-center py-4 md:py-8">
      <div className="text-5xl md:text-7xl font-bold text-blue-600 mb-1 md:mb-2">{days}</div>
      <div className="text-lg md:text-xl text-gray-600">天</div>
      {quitDate && (
        <p className="text-xs md:text-sm text-gray-400 mt-1 md:mt-2">
          开始于 {new Date(quitDate).toLocaleDateString('zh-CN')}
        </p>
      )}
    </div>
  );
}

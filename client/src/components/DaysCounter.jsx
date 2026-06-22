export default function DaysCounter({ days, quitDate }) {
  return (
    <div className="text-center py-8">
      <div className="text-7xl font-bold text-blue-600 mb-2">{days}</div>
      <div className="text-xl text-gray-600">天</div>
      {quitDate && (
        <p className="text-sm text-gray-400 mt-2">
          开始于 {new Date(quitDate).toLocaleDateString('zh-CN')}
        </p>
      )}
    </div>
  );
}

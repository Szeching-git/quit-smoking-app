export default function LikeFeed({ likes }) {
  if (!likes || likes.length === 0) {
    return <p className="text-gray-400 text-sm text-center py-4">还没有点赞动态</p>;
  }
  return (
    <div className="space-y-2">
      {likes.map(like => (
        <div key={like.id} className="flex items-center gap-2 text-sm bg-pink-50 rounded-lg px-3 py-2">
          <span className="text-pink-500">❤️</span>
          <span className="text-gray-700 font-medium">{like.from_nickname}</span>
          <span className="text-gray-400">赞了</span>
          <span className="text-gray-700 font-medium">{like.to_nickname}</span>
        </div>
      ))}
    </div>
  );
}

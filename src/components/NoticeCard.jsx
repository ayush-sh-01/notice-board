// A single notice card — receives notice data as "prop"
// Props = data passed from parent to child component

function NoticeCard({ notice }) {
  // Color coding based on urgency
  const urgencyColor = {
    Normal: "bg-green-100 text-green-700",
    Important: "bg-yellow-100 text-yellow-700",
    Urgent: "bg-red-100 text-red-700",
  };

  const categoryColor = "bg-blue-100 text-blue-700";

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-3">

      {/* Top row — badges */}
      <div className="flex gap-2 mb-2">
        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${categoryColor}`}>
          {notice.category}
        </span>
        <span className={`text-xs font-semibold px-2 py-1 rounded-full
                          ${urgencyColor[notice.urgency]}`}>
          {notice.urgency}
        </span>
        {notice.isPinned && (
          <span className="text-xs font-semibold px-2 py-1 rounded-full
                           bg-purple-100 text-purple-700">
            📌 Pinned
          </span>
        )}
      </div>

      {/* Title */}
      <h3 className="text-lg font-bold text-gray-800 mb-1">{notice.title}</h3>

      {/* Description */}
      <p className="text-gray-600 text-sm mb-3">{notice.description}</p>

      {/* Footer — date info */}
      <div className="text-xs text-gray-400">
        Posted by: {notice.createdBy} •
        Expires: {notice.expiryDate?.toDate?.()?.toLocaleDateString() || "N/A"}
      </div>

    </div>
  );
}

export default NoticeCard;
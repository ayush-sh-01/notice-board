import { useState, useEffect } from "react";
import { db, auth } from "../firebase/config";
import {
  collection, onSnapshot, query,
  orderBy, doc, updateDoc, deleteDoc
} from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import NoticeForm from "../components/NoticeForm";
import toast, { Toaster } from "react-hot-toast";

function AdminDashboard() {
  const [notices, setNotices] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Load all notices in real-time
  useEffect(() => {
    const q = query(
      collection(db, "notices"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setNotices(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // LOGOUT
  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  // PIN / UNPIN
  const togglePin = async (noticeId, currentPinStatus) => {
    const pinnedCount = notices.filter(n => n.isPinned).length;
    if (!currentPinStatus && pinnedCount >= 3) {
      toast.error("Maximum 3 notices can be pinned. Unpin one first.");
      return;
    }
    try {
      await updateDoc(doc(db, "notices", noticeId), {
        isPinned: !currentPinStatus
      });
      toast.success(currentPinStatus ? "Notice unpinned" : "Notice pinned!");
    } catch (error) {
      toast.error("Failed to update notice");
    }
  };

  // ARCHIVE
  const toggleArchive = async (noticeId, currentArchiveStatus) => {
    try {
      await updateDoc(doc(db, "notices", noticeId), {
        isArchived: !currentArchiveStatus
      });
      toast.success(currentArchiveStatus ? "Notice restored" : "Notice archived");
    } catch (error) {
      toast.error("Failed to archive notice");
    }
  };

  // DELETE
  const deleteNotice = async (noticeId) => {
    if (!window.confirm("Delete this notice permanently?")) return;
    try {
      await deleteDoc(doc(db, "notices", noticeId));
      toast.success("Notice deleted");
    } catch (error) {
      toast.error("Failed to delete");
    }
  };

  // PHASE 10: Auto Archive Expired Notices — Helper function
  const isExpired = (notice) => {
    const expiry = notice.expiryDate?.toDate?.();
    return expiry ? expiry < new Date() : false;
  };

  // Color coding for urgency
  const urgencyColor = {
    Normal: "bg-green-100 text-green-700",
    Important: "bg-yellow-100 text-yellow-700",
    Urgent: "bg-red-100 text-red-700",
  };

  const activeNotices = notices.filter(n => !n.isArchived);
  const archivedNotices = notices.filter(n => n.isArchived);

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster />

      {/* Top Navigation Bar */}
      <div className="bg-blue-700 text-white px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold">Admin Dashboard</h1>
          <p className="text-blue-200 text-sm">{auth.currentUser?.email}</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-white text-blue-700 px-4 py-2 rounded-lg font-semibold text-sm hover:bg-blue-50"
          >
            {showForm ? "✕ Close Form" : "+ Post Notice"}
          </button>
          <button
            onClick={handleLogout}
            className="bg-blue-600 border border-blue-400 px-4 py-2 rounded-lg text-sm hover:bg-blue-500"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {showForm && (
          <div className="mb-6">
            <NoticeForm onSuccess={() => setShowForm(false)} />
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl p-4 shadow-sm text-center">
            <p className="text-3xl font-bold text-blue-600">{activeNotices.length}</p>
            <p className="text-gray-500 text-sm">Active Notices</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm text-center">
            <p className="text-3xl font-bold text-purple-600">
              {notices.filter(n => n.isPinned).length}
            </p>
            <p className="text-gray-500 text-sm">Pinned</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm text-center">
            <p className="text-3xl font-bold text-gray-400">{archivedNotices.length}</p>
            <p className="text-gray-500 text-sm">Archived</p>
          </div>
        </div>

        {/* Active Notices */}
        <h2 className="font-bold text-gray-700 mb-3">
          Active Notices ({activeNotices.length})
        </h2>

        {loading && <p className="text-center text-gray-400 py-10">Loading...</p>}

        {activeNotices.map(notice => (
          <div key={notice.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-3">

            {/* Badges row — Phase 10 expired badge added here */}
            <div className="flex gap-2 mb-2 flex-wrap">
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
                {notice.category}
              </span>
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${urgencyColor[notice.urgency]}`}>
                {notice.urgency}
              </span>
              {notice.isPinned && (
                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full font-medium">
                  📌 Pinned
                </span>
              )}
              {/* PHASE 10: Expired badge */}
              {isExpired(notice) && (
                <span className="text-xs bg-red-100 text-red-500 px-2 py-1 rounded-full font-medium">
                  ⏰ Expired
                </span>
              )}
            </div>

            {/* Title + Description */}
            <h3 className="font-bold text-gray-800">{notice.title}</h3>
            <p className="text-gray-500 text-sm mt-1 mb-3 line-clamp-2">
              {notice.description}
            </p>

            {/* Action Buttons */}
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => togglePin(notice.id, notice.isPinned)}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition ${
                  notice.isPinned
                    ? "bg-purple-100 text-purple-700 hover:bg-purple-200"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {notice.isPinned ? "📌 Unpin" : "📌 Pin"}
              </button>

              <button
                onClick={() => toggleArchive(notice.id, notice.isArchived)}
                className="text-xs px-3 py-1.5 rounded-lg font-medium bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
              >
                📦 Archive
              </button>

              <button
                onClick={() => deleteNotice(notice.id)}
                className="text-xs px-3 py-1.5 rounded-lg font-medium bg-red-100 text-red-600 hover:bg-red-200"
              >
                🗑 Delete
              </button>
            </div>
          </div>
        ))}

        {/* Archived Notices */}
        {archivedNotices.length > 0 && (
          <div className="mt-8">
            <h2 className="font-bold text-gray-400 mb-3">
              Archived Notices ({archivedNotices.length})
            </h2>
            {archivedNotices.map(notice => (
              <div key={notice.id} className="bg-gray-50 rounded-xl border border-gray-200 p-4 mb-3 opacity-70">
                <h3 className="font-semibold text-gray-500">{notice.title}</h3>
                <p className="text-gray-400 text-xs mb-2">
                  {notice.category} • {notice.urgency}
                </p>
                <button
                  onClick={() => toggleArchive(notice.id, notice.isArchived)}
                  className="text-xs px-3 py-1.5 rounded-lg font-medium bg-green-100 text-green-700 hover:bg-green-200"
                >
                  ♻️ Restore
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
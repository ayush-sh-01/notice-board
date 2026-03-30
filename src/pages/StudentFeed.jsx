import { useState, useEffect } from "react";
import { db, auth } from "../firebase/config";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { doc, updateDoc, getDoc } from "firebase/firestore";
import NoticeCard from "../components/NoticeCard";
import { requestNotificationPermission, onForegroundMessage } from "../firebase/fcm";
import toast from "react-hot-toast";

const CATEGORIES = [
  "All", "Academic", "Placement", "Events",
  "Scholarships", "Sports", "Hostel", "General"
];

function StudentFeed() {
  const [notices, setNotices] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [subscribedCategories, setSubscribedCategories] = useState([]);

  // Load user's subscribed categories
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const userRef = doc(db, "users", user.uid);
    getDoc(userRef).then((docSnap) => {
      if (docSnap.exists()) {
        setSubscribedCategories(docSnap.data().subscribedCategories || []);
      }
    });
  }, []);

  // Real-time notices + Notification setup
  useEffect(() => {
    const q = query(
      collection(db, "notices"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const today = new Date();
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })).filter(notice => {
        const expiry = notice.expiryDate?.toDate?.();
        return expiry ? expiry >= today : true;
      });

      setNotices(data);
      setFiltered(data);
      setLoading(false);
    });

    // Request notification permission
    requestNotificationPermission();

    // Show foreground notifications
    const unsubFCM = onForegroundMessage((payload) => {
      toast.success(
        `${payload.notification.title}: ${payload.notification.body}`,
        { duration: 6000 }
      );
    });

    return () => {
      unsubscribe();
      unsubFCM();
    };
  }, []);

  // Filter logic
  useEffect(() => {
    let result = [...notices];

    if (activeCategory !== "All") {
      result = result.filter(n => n.category === activeCategory);
    }

    if (searchText.trim()) {
      result = result.filter(n =>
        n.title.toLowerCase().includes(searchText.toLowerCase()) ||
        n.description.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    setFiltered(result);
  }, [activeCategory, searchText, notices]);

  // Toggle Subscription
  const toggleSubscription = async (category) => {
    const user = auth.currentUser;
    if (!user) return;

    const userRef = doc(db, "users", user.uid);
    const userDoc = await getDoc(userRef);
    const current = userDoc.data()?.subscribedCategories || [];

    let updated;
    if (current.includes(category)) {
      updated = current.filter(c => c !== category);
      toast.success(`Unsubscribed from ${category}`);
    } else {
      updated = [...current, category];
      toast.success(`Subscribed to ${category} notifications!`);
    }

    await updateDoc(userRef, { subscribedCategories: updated });
    setSubscribedCategories(updated);
  };

  const pinnedNotices = filtered.filter(n => n.isPinned);
  const regularNotices = filtered.filter(n => !n.isPinned);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-blue-600 text-white py-4 px-6">
        <h1 className="text-2xl font-bold">College Notice Board</h1>
        <p className="text-blue-200 text-sm">Stay updated with all campus notices</p>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Search Bar */}
        <input
          type="text"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="🔍 Search notices..."
          className="w-full border rounded-xl px-4 py-3 mb-4 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {/* Category Filters with Subscription */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
          {/* All Button (for filtering) */}
          <button
            onClick={() => setActiveCategory("All")}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition
              ${activeCategory === "All" ? "bg-blue-600 text-white" : "bg-white text-gray-600 border hover:bg-gray-50"}`}
          >
            All
          </button>

          {/* Subscribable Categories */}
          {CATEGORIES.filter(c => c !== "All").map(cat => (
            <button
              key={cat}
              onClick={() => toggleSubscription(cat)}
              className={`text-xs px-3 py-1.5 rounded-full border transition flex items-center gap-1
                ${subscribedCategories.includes(cat)
                  ? "bg-green-500 text-white border-green-500"
                  : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
                }`}
            >
              {subscribedCategories.includes(cat) ? "🔔" : "🔕"} {cat}
            </button>
          ))}
        </div>

        {/* Pinned Notices */}
        {pinnedNotices.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-bold text-purple-600 uppercase tracking-wide mb-3">
              📌 Pinned Notices
            </h2>
            {pinnedNotices.map(notice => (
              <NoticeCard key={notice.id} notice={notice} />
            ))}
          </div>
        )}

        {/* Regular Notices */}
        <div>
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">
            All Notices ({regularNotices.length})
          </h2>

          {loading && <p className="text-center text-gray-400 py-10">Loading notices...</p>}

          {!loading && regularNotices.length === 0 && (
            <p className="text-center text-gray-400 py-10">No notices found.</p>
          )}

          {regularNotices.map(notice => (
            <NoticeCard key={notice.id} notice={notice} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default StudentFeed;
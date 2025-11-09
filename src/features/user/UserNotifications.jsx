import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-hot-toast";
import { Bell, CheckCircle, Loader2 } from "lucide-react";

export default function UserNotifications() {
  const { user, profile, loading } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  // 📥 تحميل الإشعارات الخاصة بالمستخدم
  useEffect(() => {
    if (!loading && user) {
      loadNotifications();
    }
  }, [user, loading]);

  async function loadNotifications() {
    try {
      setLoadingData(true);
      const { data, error } = await supabase
        .from("notifications")
        .select("id, title, body, is_read, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setNotifications(data || []);
    } catch (err) {
      console.error(err);
      toast.error("Error loading notifications.");
    } finally {
      setLoadingData(false);
    }
  }

  // ✅ وضع الإشعار كمقروء
  async function markAsRead(id) {
    try {
      const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", id);
      if (error) throw error;

      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      toast.success("Marked as read.");
    } catch (err) {
      console.error(err);
      toast.error("Error updating notification.");
    }
  }

  if (loadingData)
    return (
      <div className="min-h-screen grid place-items-center bg-slate-950 text-white">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white px-4 py-10">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Bell className="text-indigo-400" size={36} />
          <div>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 text-transparent bg-clip-text">
              Notifications
            </h1>
            <p className="text-gray-400 mt-1">Your recent messages and alerts</p>
          </div>
        </div>

        {/* Notifications List */}
        {notifications.length === 0 ? (
          <div className="text-center text-gray-400 py-16">
            No notifications yet 📭
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`border border-white/10 rounded-2xl p-5 bg-white/10 backdrop-blur-xl transition ${
                  n.is_read
                    ? "opacity-70"
                    : "bg-gradient-to-r from-indigo-600/10 to-purple-600/10"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-lg font-semibold text-indigo-300">
                      {n.title}
                    </h2>
                    <p className="text-gray-300 text-sm mt-1">{n.body}</p>
                    <p className="text-gray-500 text-xs mt-2">
                      {new Date(n.created_at).toLocaleString()}
                    </p>
                  </div>
                  {!n.is_read && (
                    <button
                      onClick={() => markAsRead(n.id)}
                      className="text-sm text-green-400 flex items-center gap-1 hover:text-green-300"
                    >
                      <CheckCircle size={14} />
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

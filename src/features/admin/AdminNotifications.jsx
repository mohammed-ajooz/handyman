import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Bell, Send, Users, Shield, Loader2, Search, Trash2 } from "lucide-react";

export default function AdminNotifications() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  const [audienceType, setAudienceType] = useState("role"); // all | role | user
  const [role, setRole] = useState("provider");            // customer | provider | admin
  const [email, setEmail] = useState("");                  // for single user
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  const [recent, setRecent] = useState([]);
  const [loadingRecent, setLoadingRecent] = useState(true);

  // 🔐 حماية المشرف
  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [loading, user, navigate]);
  useEffect(() => {
    if (profile && profile.role !== "admin") navigate("/");
  }, [profile, navigate]);

  // 📥 تحميل آخر الإشعارات
  useEffect(() => {
    loadRecent();
  }, []);
  async function loadRecent() {
    try {
      setLoadingRecent(true);
      const { data, error } = await supabase
        .from("notifications")
        .select(
          `
          id, title, body, is_read, created_at,
          user: user_id ( id, full_name, email, role )
        `
        )
        .order("created_at", { ascending: false })
        .limit(30);
      if (error) throw error;
      setRecent(data || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load notifications.");
    } finally {
      setLoadingRecent(false);
    }
  }

  // 🗑️ حذف إشعار
  async function deleteNotification(id) {
    if (!confirm("Delete this notification?")) return;
    try {
      const { error } = await supabase.from("notifications").delete().eq("id", id);
      if (error) throw error;
      setRecent((prev) => prev.filter((n) => n.id !== id));
      toast.success("Notification deleted.");
    } catch (err) {
      console.error(err);
      toast.error("Delete failed.");
    }
  }

  // 📤 إرسال الإشعارات
  async function sendNotifications(e) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      toast.error("Please fill title and body.");
      return;
    }
    try {
      setSending(true);

      let targets = [];

      if (audienceType === "user") {
        if (!email.trim()) {
          toast.error("Enter user email.");
          setSending(false);
          return;
        }
        const { data: rows, error } = await supabase
          .from("profiles")
          .select("id, email, role, full_name")
          .eq("email", email.trim())
          .limit(1);
        if (error) throw error;
        if (!rows || rows.length === 0) {
          toast.error("No user found with that email.");
          setSending(false);
          return;
        }
        targets = rows.map((r) => r.id);
      }

      if (audienceType === "role") {
        const { data: rows, error } = await supabase
          .from("profiles")
          .select("id")
          .eq("role", role)
          .limit(1000); // لمنع إدراج هائل أثناء التطوير
        if (error) throw error;
        targets = rows.map((r) => r.id);
      }

      if (audienceType === "all") {
        const { data: rows, error } = await supabase
          .from("profiles")
          .select("id")
          .limit(2000);
        if (error) throw error;
        targets = rows.map((r) => r.id);
      }

      if (!targets.length) {
        toast("No recipients found.");
        setSending(false);
        return;
      }

      const payload = targets.map((uid) => ({
        user_id: uid,
        title: title.trim(),
        body: body.trim(),
        is_read: false,
      }));

      const { error: insertError } = await supabase
        .from("notifications")
        .insert(payload);

      if (insertError) throw insertError;

      toast.success(`✅ Sent to ${targets.length} recipient(s).`);
      setTitle("");
      setBody("");
      setEmail("");
      loadRecent();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to send notifications.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white px-4 py-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 text-transparent bg-clip-text">
              Admin Notifications
            </h1>
            <p className="text-gray-400 mt-1">Send system announcements and updates</p>
          </div>
          <Bell className="text-indigo-400" size={40} />
        </div>

        {/* Form */}
        <form
          onSubmit={sendNotifications}
          className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-6 grid gap-4"
        >
          {/* Audience */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm mb-1 text-gray-300">Audience</label>
              <select
                className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white"
                value={audienceType}
                onChange={(e) => setAudienceType(e.target.value)}
              >
                <option value="role" className="bg-slate-900">By Role</option>
                <option value="user" className="bg-slate-900">Single User</option>
                <option value="all" className="bg-slate-900">All Users</option>
              </select>
            </div>

            {audienceType === "role" && (
              <div>
                <label className="block text-sm mb-1 text-gray-300">Role</label>
                <div className="relative">
                  <Users className="absolute left-3 top-2.5 text-gray-400" size={16} />
                  <select
                    className="w-full pl-9 pr-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="customer" className="bg-slate-900">Customer</option>
                    <option value="provider" className="bg-slate-900">Provider</option>
                    <option value="admin" className="bg-slate-900">Admin</option>
                  </select>
                </div>
              </div>
            )}

            {audienceType === "user" && (
              <div>
                <label className="block text-sm mb-1 text-gray-300">User Email</label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                  <input
                    type="email"
                    placeholder="user@example.com"
                    className="w-full pl-9 pr-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white placeholder-gray-400"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Title / Body */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label className="block text-sm mb-1 text-gray-300">Title *</label>
              <input
                type="text"
                placeholder="Announcement title"
                className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white placeholder-gray-400"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm mb-1 text-gray-300">Message *</label>
              <textarea
                rows="3"
                placeholder="Write your message here..."
                className="w-full px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:border-indigo-400 outline-none text-white placeholder-gray-400 resize-none"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={sending}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-semibold flex items-center gap-2 disabled:opacity-60"
            >
              <Send size={18} />
              {sending ? "Sending..." : "Send Notification"}
            </button>
          </div>
        </form>

        {/* Recent */}
        <div className="mt-10 bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-indigo-300">Recent Notifications</h2>
            <button
              onClick={loadRecent}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm"
            >
              Refresh
            </button>
          </div>

          {loadingRecent ? (
            <div className="text-gray-400">Loading…</div>
          ) : recent.length === 0 ? (
            <p className="text-gray-400 text-sm">No notifications yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/20 text-gray-400 text-sm">
                    <th className="p-3">User</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Title</th>
                    <th className="p-3">Message</th>
                    <th className="p-3">Read</th>
                    <th className="p-3">Date</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((n) => (
                    <tr key={n.id} className="border-b border-white/10 hover:bg-white/5 transition">
                      <td className="p-3">{n.user?.full_name || "—"}</td>
                      <td className="p-3 text-gray-300">{n.user?.email || "—"}</td>
                      <td className="p-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            n.user?.role === "admin"
                              ? "bg-purple-500/20 text-purple-300"
                              : n.user?.role === "provider"
                              ? "bg-indigo-500/20 text-indigo-300"
                              : "bg-green-500/20 text-green-300"
                          }`}
                        >
                          {n.user?.role || "—"}
                        </span>
                      </td>
                      <td className="p-3">{n.title}</td>
                      <td className="p-3 text-gray-300">{n.body}</td>
                      <td className="p-3">{n.is_read ? "Yes" : "No"}</td>
                      <td className="p-3 text-gray-400 text-sm">
                        {new Date(n.created_at).toLocaleString()}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => deleteNotification(n.id)}
                          className="p-1.5 rounded bg-red-600 hover:bg-red-700"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="mt-6 text-xs text-gray-400 flex items-center gap-2">
          <Shield size={14} />
          <span>
            Tip: In production, prefer a Postgres function (RPC) to fan-out messages efficiently.
          </span>
        </div>
      </div>
    </div>
  );
}
